import { preview, previewConfigured, json } from "../../lib/declarationPreview";
import type { APIRoute } from "astro";
import { randomUUID } from "node:crypto";
import { isAbsolute } from "node:path";

export const prerender = false;

export const ALL: APIRoute = async (context) => {
  if (previewConfigured()) {
    try {
      return await preview(context);
    } catch {
      return json("Board unavailable. Please retry.", 503);
    }
  }
  const { request, url, cookies } = context;
  const file = process.env.FSA_PREVIEW_DB;
  if (
    !import.meta.env.DEV ||
    url.hostname !== "127.0.0.1" ||
    !file ||
    !isAbsolute(file)
  ) {
    return request.method === "GET"
      ? json({ open: false, posts: [] })
      : json("Submissions are closed.", 403);
  }
  if (
    request.method !== "GET" &&
    (request.method !== "POST" ||
      request.headers.get("origin") !== url.origin ||
      request.headers.get("content-type") !== "application/json")
  ) {
    return json("Invalid request.", 403);
  }
  const visitor = cookies.get("declaration_visitor")?.value || randomUUID();
  cookies.set("declaration_visitor", visitor, {
    httpOnly: true,
    sameSite: "strict",
    path: "/api/declarations",
  });
  const sqlite = process.getBuiltinModule("node:sqlite");
  if (!sqlite) return json("Node 24 required.", 503);
  const db = new sqlite.DatabaseSync(file);
  try {
    db.exec(`
      CREATE TABLE IF NOT EXISTS declarations(
        id TEXT PRIMARY KEY, alias TEXT, body TEXT, state TEXT DEFAULT 'pending',
        reported INTEGER DEFAULT 0, dhr TEXT, responded INTEGER
      );
      CREATE TABLE IF NOT EXISTS reactions(
        id TEXT, visitor TEXT, PRIMARY KEY(id, visitor)
      );
    `);
    if (request.method === "GET") {
      const posts = db
        .prepare(
          `SELECT id,alias,body,dhr,responded,
        (SELECT COUNT(*) FROM reactions WHERE id=p.id) likes,
        EXISTS(SELECT 1 FROM reactions WHERE id=p.id AND visitor=?) liked
        FROM declarations p WHERE state='public' ORDER BY rowid DESC`,
        )
        .all(visitor);
      return json({ open: true, posts });
    }
    if (Number(request.headers.get("content-length") || Infinity) > 4096)
      return json("Message too large.", 413);
    const data = await request.json().catch(() => null);
    if (!data) return json("Invalid submission.", 400);
    const { action, alias, body, id, consent } = data;
    if (action === "post") {
      if (
        typeof alias !== "string" ||
        typeof body !== "string" ||
        !body.trim() ||
        body.length > 280 ||
        alias.length > 24 ||
        /dhr|department|official/i.test(alias.normalize("NFKC")) ||
        consent !== true
      )
        return json("Check your alias, declaration and consent.", 400);
      db.prepare("INSERT INTO declarations(id,alias,body) VALUES(?,?,?)").run(
        randomUUID(),
        alias.trim(),
        body.trim(),
      );
    } else {
      if (
        typeof id !== "string" ||
        !db
          .prepare("SELECT id FROM declarations WHERE id=? AND state='public'")
          .get(id)
      )
        return json("Declaration unavailable.", 404);
      if (action === "report")
        db.prepare("UPDATE declarations SET reported=1 WHERE id=?").run(id);
      else if (action === "like")
        db.prepare("INSERT OR IGNORE INTO reactions VALUES(?,?)").run(
          id,
          visitor,
        );
      else if (action === "unlike")
        db.prepare("DELETE FROM reactions WHERE id=? AND visitor=?").run(
          id,
          visitor,
        );
      else return json("Unknown action.", 400);
    }
    return json({ ok: true });
  } finally {
    db.close();
  }
};
