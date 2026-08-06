import type { APIRoute } from "astro";
import { editorialRequestIsAuthorized, getEditorialOwnerConfig } from "../../../../lib/editorialAuth";
import { recordStoryDecision } from "../../../../lib/editorialStore";

export const prerender = false;

const allowedStates = new Set(["approved", "needs-revision", "parked"]);

export const PATCH: APIRoute = async ({ request, params }) => {
  if (!(await editorialRequestIsAuthorized(request))) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json() as { state?: string; revisionId?: string; note?: string };
    if (!body.state || !allowedStates.has(body.state) || !body.revisionId || !params.id) {
      return Response.json({ error: "A valid state and exact revision are required." }, { status: 400 });
    }
    const story = await recordStoryDecision({
      storyId: params.id,
      state: body.state as "approved" | "needs-revision" | "parked",
      revisionId: body.revisionId,
      note: String(body.note || "Owner decision recorded from the dashboard."),
      owner: getEditorialOwnerConfig().ownerEmail,
    });
    return Response.json({ story });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Unable to record the owner decision." },
      { status: 409 },
    );
  }
};
