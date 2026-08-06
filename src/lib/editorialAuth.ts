export const EDITORIAL_SESSION_COOKIE = "fsa_editorial_session";
export const EDITORIAL_SESSION_SECONDS = 60 * 60 * 8;

type OwnerConfig = {
  ownerEmail: string;
  password: string;
  sessionSecret: string;
  configured: boolean;
};

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function runtimeEnv(name: string): string {
  const nodeValue = typeof process !== "undefined" ? process.env[name] : undefined;
  const astroValue = (import.meta.env as Record<string, string | undefined>)[name];
  return nodeValue || astroValue || "";
}

export function getEditorialOwnerConfig(): OwnerConfig {
  const password = runtimeEnv("FSA_OWNER_PASSWORD");
  const sessionSecret = runtimeEnv("FSA_SESSION_SECRET");
  return {
    ownerEmail: runtimeEnv("FSA_OWNER_EMAIL") || "owner@foodsexalcohol.com",
    password,
    sessionSecret,
    configured: Boolean(password && sessionSecret),
  };
}

function encodeBase64Url(bytes: Uint8Array): string {
  let value = "";
  for (const byte of bytes) value += String.fromCharCode(byte);
  return btoa(value).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodeBase64Url(value: string): Uint8Array {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
  const decoded = atob(padded);
  return Uint8Array.from(decoded, (character) => character.charCodeAt(0));
}

async function hmac(value: string, secret: string): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(value)));
}

function constantTimeEqual(left: Uint8Array, right: Uint8Array): boolean {
  if (left.length !== right.length) return false;
  let mismatch = 0;
  for (let index = 0; index < left.length; index += 1) mismatch |= left[index] ^ right[index];
  return mismatch === 0;
}

export async function passwordMatches(provided: string, expected: string): Promise<boolean> {
  const [left, right] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(provided)),
    crypto.subtle.digest("SHA-256", encoder.encode(expected)),
  ]);
  return constantTimeEqual(new Uint8Array(left), new Uint8Array(right));
}

export async function createEditorialSession(ownerEmail: string, secret: string): Promise<string> {
  const payload = JSON.stringify({
    email: ownerEmail,
    expiresAt: Math.floor(Date.now() / 1000) + EDITORIAL_SESSION_SECONDS,
  });
  const encodedPayload = encodeBase64Url(encoder.encode(payload));
  const signature = encodeBase64Url(await hmac(encodedPayload, secret));
  return `${encodedPayload}.${signature}`;
}

export async function validateEditorialSession(token: string | undefined, secret: string): Promise<{ email: string } | null> {
  if (!token || !secret) return null;
  const [encodedPayload, encodedSignature, extra] = token.split(".");
  if (!encodedPayload || !encodedSignature || extra) return null;

  try {
    const expected = await hmac(encodedPayload, secret);
    const actual = decodeBase64Url(encodedSignature);
    if (!constantTimeEqual(expected, actual)) return null;

    const payload = JSON.parse(decoder.decode(decodeBase64Url(encodedPayload))) as {
      email?: string;
      expiresAt?: number;
    };
    if (!payload.email || !payload.expiresAt || payload.expiresAt <= Math.floor(Date.now() / 1000)) return null;
    return { email: payload.email };
  } catch {
    return null;
  }
}

export async function editorialRequestIsAuthorized(request: Request): Promise<boolean> {
  if (import.meta.env.DEV && !getEditorialOwnerConfig().configured) return true;
  const config = getEditorialOwnerConfig();
  if (!config.configured) return false;
  const cookieHeader = request.headers.get("cookie") || "";
  const cookie = cookieHeader
    .split(";")
    .map((entry) => entry.trim().split("="))
    .find(([name]) => name === EDITORIAL_SESSION_COOKIE);
  const token = cookie ? decodeURIComponent(cookie.slice(1).join("=")) : undefined;
  return Boolean(await validateEditorialSession(token, config.sessionSecret));
}
