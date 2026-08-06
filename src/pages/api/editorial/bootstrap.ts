import type { APIRoute } from "astro";
import { editorialRequestIsAuthorized, getEditorialOwnerConfig } from "../../../lib/editorialAuth";
import { seedEditorialDatabase } from "../../../lib/editorialStore";

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  if (!(await editorialRequestIsAuthorized(request))) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    await seedEditorialDatabase(getEditorialOwnerConfig().ownerEmail);
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Unable to initialize the editorial workspace." },
      { status: 503 },
    );
  }
};
