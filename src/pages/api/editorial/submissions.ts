import type { APIRoute } from "astro";
import { editorialRequestIsAuthorized, getEditorialOwnerConfig } from "../../../lib/editorialAuth";
import { createSubmission, type SubmissionInput } from "../../../lib/editorialStore";

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  if (!(await editorialRequestIsAuthorized(request))) return Response.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await request.json() as Partial<SubmissionInput>;
    const required = ["title", "section", "authorName", "authorEmail", "pitch", "body"] as const;
    if (required.some((key) => !String(body[key] || "").trim())) {
      return Response.json({ error: "Title, section, author, email, pitch, and article body are required." }, { status: 400 });
    }
    if (!(["Food", "Sex", "Alcohol"] as const).includes(body.section as SubmissionInput["section"])) {
      return Response.json({ error: "Choose Food, Sex, or Alcohol." }, { status: 400 });
    }
    const submission = await createSubmission({
      title: String(body.title).trim(),
      section: body.section as SubmissionInput["section"],
      authorName: String(body.authorName).trim(),
      authorEmail: String(body.authorEmail).trim(),
      pitch: String(body.pitch).trim(),
      body: String(body.body).trim(),
      rightsAttested: Boolean(body.rightsAttested),
      disclosure: String(body.disclosure || "").trim(),
    }, getEditorialOwnerConfig().ownerEmail);
    return Response.json({ submission }, { status: 201 });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Unable to save the submission." }, { status: 503 });
  }
};
