import cases from "../scripts/cases.js?raw";
import audit from "../scripts/audit.js?raw";
import style from "../styles/audit.css?raw";
import type { APIRoute } from "astro";
import { neon } from "@neondatabase/serverless";
import { createHash } from "node:crypto";
import { previewConfigured } from "../lib/declarationPreview";

export const prerender = false;

// The branded bundle stays private. Only serve the reviewed version.
const digest =
  "8c2d7790308a40b00a5f9f70bab92f5120c6a918c31a812ee639a387d0682726";
const headers = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
};

export const GET: APIRoute = async ({ url }) => {
  try {
    let html: string;
    if (
      import.meta.env.DEV &&
      url.hostname === "127.0.0.1" &&
      process.env.PDOOM_FIXTURE
    ) {
      const { readFile } = await import("node:fs/promises");
      html = await readFile(process.env.PDOOM_FIXTURE, "utf8");
    } else if (previewConfigured()) {
      const sql = neon(process.env.DECLARATIONS_DATABASE_URL!);
      const [page] =
        await sql`SELECT html FROM public.preview_pages WHERE digest = ${digest}`;
      html = page.html;
    } else {
      return new Response("Not found", { status: 404, headers });
    }
    if (createHash("sha256").update(html).digest("hex") !== digest) {
      throw new Error("Unexpected calculator version");
    }
    // Keep the digest-verified private artwork, fonts, shared scenarios and dial.
    const start = html.indexOf("const historyKey=");
    const gauge = html.indexOf("function gauge(");
    const end = html.indexOf("function home()");
    if (start < 0 || gauge <= start || end <= gauge)
      throw Error("Unexpected shell");
    html =
      html.slice(0, start).replace("</style>", () => style + "</style>") +
      "\nconst ctx=document.getElementById('dial').getContext('2d');\n" +
      html
        .slice(gauge, end)
        .replace("i>=75", "i>=80")
        .replace("i>=65", "i>=60") +
      cases +
      "\n" +
      audit +
      "\n</script></body></html>";
    return new Response(html, {
      headers: { ...headers, "Content-Type": "text/html; charset=utf-8" },
    });
  } catch {
    return new Response("Calculator unavailable. Please try again.", {
      status: 503,
      headers,
    });
  }
};
