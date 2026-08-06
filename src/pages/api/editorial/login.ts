import type { APIRoute } from "astro";
import {
  createEditorialSession,
  EDITORIAL_SESSION_COOKIE,
  EDITORIAL_SESSION_SECONDS,
  getEditorialOwnerConfig,
  passwordMatches,
} from "../../../lib/editorialAuth";

export const prerender = false;

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  const config = getEditorialOwnerConfig();
  if (!config.configured) {
    return new Response("Editorial authentication is not configured.", { status: 503 });
  }

  const form = await request.formData();
  const email = String(form.get("email") || "").trim().toLowerCase();
  const password = String(form.get("password") || "");
  const emailMatches = email === config.ownerEmail.toLowerCase();
  const secretMatches = await passwordMatches(password, config.password);

  if (!emailMatches || !secretMatches) return redirect("/editorial?error=invalid", 303);

  const session = await createEditorialSession(config.ownerEmail, config.sessionSecret);
  cookies.set(EDITORIAL_SESSION_COOKIE, session, {
    path: "/",
    httpOnly: true,
    secure: import.meta.env.PROD,
    sameSite: "strict",
    maxAge: EDITORIAL_SESSION_SECONDS,
  });
  return redirect("/editorial", 303);
};
