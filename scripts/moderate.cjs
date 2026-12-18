const { DatabaseSync } = require("node:sqlite");
const file = process.env.FSA_PREVIEW_DB;
if (
  !file ||
  !require("node:path").isAbsolute(file) ||
  !require("node:fs").existsSync(file)
)
  throw Error("Set FSA_PREVIEW_DB and open the local board first.");
const db = new DatabaseSync(file);
const [action, id, ...words] = process.argv.slice(2);
if (action === "queue") {
  console.table(
    db
      .prepare("SELECT * FROM declarations WHERE state='pending' OR reported=1")
      .all(),
  );
} else {
  const updates = new Map([
    ["approve", "state='public'"],
    ["hide", "state='hidden'"],
    ["clear", "reported=0"],
    ["respond", "dhr=?, responded=?"],
  ]);
  if (!updates.has(action))
    throw Error("Use queue, approve, hide, clear or respond.");
  const args = action === "respond" ? [words.join(" "), Date.now()] : [];
  if (
    !db
      .prepare("UPDATE declarations SET " + updates.get(action) + " WHERE id=?")
      .run(...args, id).changes
  )
    throw Error("Unknown declaration.");
}
db.close();
