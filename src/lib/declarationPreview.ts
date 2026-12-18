import { neon } from "@neondatabase/serverless";
import { createHash, timingSafeEqual } from "node:crypto";
import type { APIContext } from "astro";

export function json(value: unknown, status = 200) {
  return Response.json(value, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

const digest = (value: string) => createHash("sha256").update(value).digest();
export function previewConfigured() {
  return (
    process.env.VERCEL_ENV === "preview" &&
    process.env.VERCEL_GIT_COMMIT_REF === "codex/last-24-hours" &&
    process.env.DECLARATIONS_DATABASE_URL &&
    (process.env.DECLARATIONS_REVIEW_KEY?.length ?? 0) >= 32
  );
}

export async function preview({ request, url, cookies }: APIContext) {
  const sql = neon(process.env.DECLARATIONS_DATABASE_URL!);
  const token = request.headers.get("authorization");
  if (token) {
    if (
      !timingSafeEqual(
        digest(token),
        digest("Bearer " + process.env.DECLARATIONS_REVIEW_KEY),
      )
    )
      return json("Access denied.", 401);
    if (request.method === "GET") {
      const [settings] = await sql`select accepting from board_settings`;
      const posts =
        await sql`select id,alias,body,consent_at,reported,dhr,state,version from declarations where state in ('pending','public') order by reported desc,(state='pending') desc,consent_at asc`;
      return json({ ...settings, posts });
    }
  }
  if (
    request.method !== "GET" &&
    (request.method !== "POST" ||
      request.headers.get("origin") !== url.origin ||
      request.headers.get("content-type") !== "application/json")
  )
    return json("Invalid request.", 403);
  const cookie = cookies.get("declaration_visitor")?.value;
  const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
  const visitor = cookie && uuid.test(cookie) ? cookie : crypto.randomUUID();
  if (!cookie || cookie !== visitor)
    cookies.set("declaration_visitor", visitor, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      path: "/api/declarations",
    });
  if (request.method === "GET") {
    const [settings] =
      await sql`select accepting and (select count(*) from declarations where state='pending')<100 as accepting from board_settings`;
    const posts =
      await sql`select id,alias,body,dhr,extract(epoch from responded)::float8 responded,
 (select count(*)::int from reactions r where r.id=p.id) likes,
 exists(select 1 from reactions r where r.id=p.id and visitor=${visitor}) liked
 from declarations p where state='public' order by consent_at desc`;
    return json({ open: settings.accepting, hosted: true, posts });
  }
  const size = Number(request.headers.get("content-length") || Infinity);
  if (!Number.isFinite(size) || size > 4096)
    return json("Message too large.", 413);
  const data = await request.json().catch(() => null);
  if (!data) return json("Invalid request.", 400);
  const { action, id, alias, body, consent, version } = data;
  if (token && (action === "pause" || action === "resume")) {
    await sql`update board_settings set accepting=${action === "resume"}`;
    return json({ ok: true });
  }
  if (!token && action === "post") {
    if (data.parent != null) return json("Visitor replies are closed.", 400);
    if (
      consent !== true ||
      typeof body !== "string" ||
      !body.trim() ||
      body.length > 280 ||
      typeof alias !== "string" ||
      alias.length > 24 ||
      /dhr|department|official/i.test(alias.normalize("NFKC"))
    )
      return json("Check your alias, declaration and consent.", 400);
    const [, rows] = await sql.transaction([
      sql`select singleton from board_settings for update`,
      sql`insert into declarations(alias,body) select ${alias.trim()},${body.trim()} from board_settings where accepting and (select count(*) from declarations where state='pending')<100 returning id`,
    ]);
    return rows.length
      ? json({ ok: true })
      : json("Submissions are paused.", 409);
  }
  if (typeof id !== "string" || !uuid.test(id))
    return json("Unavailable.", 404);
  if (token) {
    if (
      !Number.isInteger(version) ||
      !["approve", "reject", "hide", "clear", "respond"].includes(action)
    )
      return json("Invalid review.", 400);
    const reply = typeof body === "string" ? body.trim() : "";
    const [result] =
      await sql`select review_post(${id},${version},${action},${reply}) as ok`;
    return result.ok
      ? json(result)
      : json(
          "Check the reply or refresh the queue. This post may have changed.",
          409,
        );
  }
  if (action === "report") {
    const rows =
      await sql`update declarations set reported=true,version=version+1 where id=${id} and state='public' returning id`;
    if (!rows.length) return json("Unavailable.", 404);
  } else if (action === "like") {
    await sql`insert into reactions select id,${visitor}::uuid from declarations where id=${id} and state='public' on conflict do nothing`;
  } else if (action === "unlike") {
    await sql`delete from reactions where id=${id} and visitor=${visitor}`;
  } else return json("Invalid action.", 400);
  return json({ ok: true });
}
