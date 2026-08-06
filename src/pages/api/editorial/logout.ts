import type { APIRoute } from "astro";
import { EDITORIAL_SESSION_COOKIE } from "../../../lib/editorialAuth";

export const prerender = false;

export const POST: APIRoute = async ({ cookies, redirect }) => {
  cookies.delete(EDITORIAL_SESSION_COOKIE, { path: "/" });
  return redirect("/editorial", 303);
};
