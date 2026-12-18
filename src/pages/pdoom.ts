import type { APIRoute } from "astro";
import { neon } from "@neondatabase/serverless";
import { createHash } from "node:crypto";
import { previewConfigured } from "../lib/declarationPreview";

export const prerender = false;

// The branded bundle stays private. Only serve the reviewed version.
const digest = "fe106d4d9419c7c7f32595414fb78f49b670836d26f75768b557263fce8327c2";
const headers = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
};

export const GET: APIRoute = async ({ url }) => {
  try {
    let html: string;
    if (import.meta.env.DEV && url.hostname === "127.0.0.1" && process.env.PDOOM_FIXTURE) {
      const { readFile } = await import("node:fs/promises");
      html = await readFile(process.env.PDOOM_FIXTURE, "utf8");
    } else if (previewConfigured()) {
      const sql = neon(process.env.DECLARATIONS_DATABASE_URL!);
      const [page] = await sql`SELECT html FROM public.preview_pages WHERE digest = ${digest}`;
      html = page.html;
    } else {
      return new Response("Not found", { status: 404, headers });
    }
    if (createHash("sha256").update(html).digest("hex") !== digest) {
      throw new Error("Unexpected calculator version");
    }
    return new Response(html, {
      headers: { ...headers, "Content-Type": "text/html; charset=utf-8" },
    });
  } catch {
    return new Response("Calculator unavailable. Please try again.", { status: 503, headers });
  }
};
