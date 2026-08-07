import type { APIRoute } from "astro";
import { editorialRequestIsAuthorized, getEditorialOwnerConfig } from "../../../../lib/editorialAuth";
import { updateSubmission } from "../../../../lib/editorialStore";

export const prerender = false;

const allowedStatuses = new Set(["triage", "needs-info", "accepted", "rejected"]);

export const PATCH: APIRoute = async ({ request, params }) => {
  if (!(await editorialRequestIsAuthorized(request))) return Response.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await request.json() as { status?: string; note?: string };
    if (!params.id || !body.status || !allowedStatuses.has(body.status)) return Response.json({ error: "Choose a valid submission status." }, { status: 400 });
    const submission = await updateSubmission(params.id, body.status as "triage" | "needs-info" | "accepted" | "rejected", String(body.note || ""), getEditorialOwnerConfig().ownerEmail);
    return Response.json({ submission });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Unable to update the submission." }, { status: 409 });
  }
};
