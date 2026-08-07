import type { APIRoute } from "astro";
import { editorialRequestIsAuthorized, getEditorialOwnerConfig } from "../../../../../lib/editorialAuth";
import { convertSubmissionToStory } from "../../../../../lib/editorialStore";

export const prerender = false;

export const POST: APIRoute = async ({ request, params }) => {
  if (!(await editorialRequestIsAuthorized(request))) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (!params.id) return Response.json({ error: "Submission id is required." }, { status: 400 });
  try {
    const result = await convertSubmissionToStory(params.id, getEditorialOwnerConfig().ownerEmail);
    return Response.json(result, { status: 201 });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Unable to convert the submission." }, { status: 409 });
  }
};
