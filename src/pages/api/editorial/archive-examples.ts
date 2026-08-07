import type { APIRoute } from "astro";
import { editorialRequestIsAuthorized, getEditorialOwnerConfig } from "../../../lib/editorialAuth";
import { archiveSeededExamples } from "../../../lib/editorialStore";

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  if (!(await editorialRequestIsAuthorized(request))) return Response.json({ error: "Unauthorized" }, { status: 401 });
  try {
    await archiveSeededExamples(getEditorialOwnerConfig().ownerEmail);
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Unable to archive the seeded examples." }, { status: 503 });
  }
};
