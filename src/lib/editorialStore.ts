import { neon } from "@neondatabase/serverless";
import {
  cloneSeededEditorialSnapshot,
  type ClaimRecord,
  type EditorialSnapshot,
  type IssueRecord,
  type ReviewPacket,
  type RightsRecord,
  type StoryRecord,
  type StoryState,
} from "../data/editorial";

type DatabaseRow = Record<string, unknown>;

function databaseUrl(): string {
  const nodeValue = typeof process !== "undefined" ? process.env.DATABASE_URL : undefined;
  const astroValue = (import.meta.env as Record<string, string | undefined>).DATABASE_URL;
  return nodeValue || astroValue || "";
}

function payloadFor<T>(row: DatabaseRow): Partial<T> {
  if (typeof row.payload === "object" && row.payload !== null) return row.payload as Partial<T>;
  if (typeof row.payload === "string") {
    try {
      return JSON.parse(row.payload) as Partial<T>;
    } catch {
      return {};
    }
  }
  return {};
}

function dateOnly(value: unknown): string {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }

  const text = String(value ?? "").trim();
  const isoDate = text.match(/^\d{4}-\d{2}-\d{2}/)?.[0];
  if (isoDate) return isoDate;

  const parsed = new Date(text);
  return Number.isNaN(parsed.getTime()) ? "" : parsed.toISOString().slice(0, 10);
}

function mapIssue(row: DatabaseRow): IssueRecord {
  const payload = payloadFor<IssueRecord>(row);
  return {
    ...payload,
    id: String(row.id),
    number: String(row.issue_number),
    title: String(row.title),
    status: String(row.state) as IssueRecord["status"],
    nextAction: String(row.next_action),
    owner: String(row.owner),
  } as IssueRecord;
}

function mapStory(row: DatabaseRow): StoryRecord {
  const payload = payloadFor<StoryRecord>(row);
  return {
    ...payload,
    id: String(row.id),
    issueId: row.issue_id ? String(row.issue_id) : undefined,
    title: String(row.title),
    slug: String(row.slug),
    section: String(row.section) as StoryRecord["section"],
    relationship: String(row.issue_relationship) as StoryRecord["relationship"],
    state: String(row.state) as StoryRecord["state"],
    nextAction: String(row.next_action),
    owner: String(row.owner),
    dueDate: dateOnly(row.due_date),
    currentRevisionId: row.current_revision_id ? String(row.current_revision_id) : undefined,
  } as StoryRecord;
}

function mapPayloadEntity<T>(row: DatabaseRow): T {
  return { ...payloadFor<T>(row), id: String(row.id) } as T;
}

export async function getEditorialSnapshot(): Promise<EditorialSnapshot> {
  const url = databaseUrl();
  if (!url) return cloneSeededEditorialSnapshot();

  try {
    const sql = neon(url);
    const [issueRows, storyRows, claimRows, rightsRows, revisionRows] = await Promise.all([
      sql`SELECT id, issue_number, title, state, next_action, owner, payload FROM issues ORDER BY issue_number`,
      sql`SELECT id, issue_id, title, slug, section, issue_relationship, state, next_action, owner, due_date, current_revision_id, payload FROM stories ORDER BY due_date, id`,
      sql`SELECT id, payload FROM claims WHERE state <> 'withdrawn' ORDER BY id`,
      sql`SELECT id, payload FROM rights_records WHERE state <> 'withdrawn' ORDER BY id`,
      sql`SELECT id, payload FROM story_revisions WHERE is_current = true AND story_id = 'story-001' LIMIT 1`,
    ]);

    if (!issueRows.length || !storyRows.length) {
      const preview = cloneSeededEditorialSnapshot();
      preview.mode = "degraded";
      preview.storageNotice = "The database is connected but has not been seeded. Apply db/editorial-schema.sql, then initialize the workspace from the protected setup action.";
      return preview;
    }

    const issues = issueRows.map((row) => mapIssue(row as DatabaseRow));
    const stories = storyRows.map((row) => mapStory(row as DatabaseRow));
    const reviewPacket = revisionRows.length
      ? (payloadFor<ReviewPacket>(revisionRows[0] as DatabaseRow) as ReviewPacket)
      : cloneSeededEditorialSnapshot().reviewPacket;

    return {
      mode: "database",
      currentIssueId: issues.find((issue) => issue.status === "owner-review")?.id || issues[0].id,
      issues,
      stories,
      claims: claimRows.map((row) => mapPayloadEntity<ClaimRecord>(row as DatabaseRow)),
      rights: rightsRows.map((row) => mapPayloadEntity<RightsRecord>(row as DatabaseRow)),
      reviewPacket,
    };
  } catch (error) {
    const preview = cloneSeededEditorialSnapshot();
    preview.mode = "degraded";
    preview.storageNotice = `Database read failed; protected preview data is shown. ${error instanceof Error ? error.message : "Unknown storage error."}`;
    return preview;
  }
}

export type StoryDecision = {
  storyId: string;
  state: Extract<StoryState, "approved" | "needs-revision" | "parked">;
  revisionId: string;
  note: string;
  owner: string;
};

export async function seedEditorialDatabase(owner: string): Promise<void> {
  const url = databaseUrl();
  if (!url) throw new Error("DATABASE_URL is not configured.");
  const sql = neon(url);
  const snapshot = cloneSeededEditorialSnapshot();

  for (const issue of snapshot.issues) {
    await sql`INSERT INTO issues (id, issue_number, title, state, next_action, owner, payload)
      VALUES (${issue.id}, ${issue.number}, ${issue.title}, ${issue.status}, ${issue.nextAction}, ${issue.owner}, ${JSON.stringify(issue)}::jsonb)
      ON CONFLICT (id) DO UPDATE SET state = EXCLUDED.state, next_action = EXCLUDED.next_action, owner = EXCLUDED.owner, payload = EXCLUDED.payload, updated_at = now()`;
  }
  for (const story of snapshot.stories) {
    await sql`INSERT INTO stories (id, issue_id, title, slug, section, issue_relationship, state, next_action, owner, due_date, current_revision_id, payload)
      VALUES (${story.id}, ${story.issueId || null}, ${story.title}, ${story.slug}, ${story.section}, ${story.relationship}, ${story.state}, ${story.nextAction}, ${story.owner}, ${story.dueDate}, ${story.currentRevisionId || null}, ${JSON.stringify(story)}::jsonb)
      ON CONFLICT (id) DO UPDATE SET issue_id = EXCLUDED.issue_id, state = EXCLUDED.state, next_action = EXCLUDED.next_action, owner = EXCLUDED.owner, due_date = EXCLUDED.due_date, current_revision_id = EXCLUDED.current_revision_id, payload = EXCLUDED.payload, updated_at = now()`;
  }
  for (const claim of snapshot.claims) {
    await sql`INSERT INTO claims (id, story_id, state, next_action, owner, payload)
      VALUES (${claim.id}, ${claim.storyId}, ${claim.status}, 'Maintain claim evidence', ${owner}, ${JSON.stringify(claim)}::jsonb)
      ON CONFLICT (id) DO UPDATE SET state = EXCLUDED.state, payload = EXCLUDED.payload, updated_at = now()`;
  }
  for (const right of snapshot.rights) {
    await sql`INSERT INTO rights_records (id, story_id, state, next_action, owner, payload)
      VALUES (${right.id}, ${right.storyId}, ${right.status}, 'Maintain rights evidence', ${owner}, ${JSON.stringify(right)}::jsonb)
      ON CONFLICT (id) DO UPDATE SET state = EXCLUDED.state, payload = EXCLUDED.payload, updated_at = now()`;
  }
  const packet = snapshot.reviewPacket;
  await sql`INSERT INTO story_revisions (id, story_id, revision_number, content_hash, is_current, state, next_action, owner, payload)
    VALUES (${packet.revisionId}, ${packet.storyId}, 17, ${packet.fingerprint}, true, 'owner-review', 'Record exact owner decision', ${owner}, ${JSON.stringify(packet)}::jsonb)
    ON CONFLICT (id) DO UPDATE SET content_hash = EXCLUDED.content_hash, is_current = true, state = EXCLUDED.state, payload = EXCLUDED.payload`;
  await sql`INSERT INTO audit_events (id, entity_type, entity_id, state, next_action, owner, payload)
    VALUES (${`audit-${crypto.randomUUID()}`}, 'workspace', 'fsa-editorial', 'seeded', 'Begin editorial cycle', ${owner}, ${JSON.stringify({ action: "seed-from-brief", occurredAt: new Date().toISOString() })}::jsonb)`;
}

export async function recordStoryDecision(decision: StoryDecision): Promise<StoryRecord> {
  const url = databaseUrl();
  if (!url) throw new Error("Durable editorial storage is not configured.");
  const sql = neon(url);
  const rows = await sql`SELECT id, issue_id, title, slug, section, issue_relationship, state, next_action, owner, due_date, current_revision_id, payload
    FROM stories WHERE id = ${decision.storyId} LIMIT 1`;
  if (!rows.length) throw new Error("Story not found.");

  const current = mapStory(rows[0] as DatabaseRow);
  if (current.currentRevisionId !== decision.revisionId) {
    throw new Error("This review packet is no longer current. Reload before recording a decision.");
  }

  const nextAction = decision.state === "approved"
    ? "Create preview deployment and verify route"
    : decision.state === "needs-revision"
      ? "Resolve the owner's exact revision request"
      : "Hold until the editorial moment changes";
  const updated = { ...current, state: decision.state, nextAction };
  const now = new Date().toISOString();
  const decisionId = `decision-${crypto.randomUUID()}`;
  const auditId = `audit-${crypto.randomUUID()}`;

  await sql`UPDATE stories
    SET state = ${decision.state}, next_action = ${nextAction}, owner = ${decision.owner}, payload = ${JSON.stringify(updated)}::jsonb, updated_at = ${now}
    WHERE id = ${decision.storyId} AND current_revision_id = ${decision.revisionId}`;
  await sql`INSERT INTO review_decisions (id, story_id, revision_id, state, next_action, owner, payload)
    VALUES (${decisionId}, ${decision.storyId}, ${decision.revisionId}, ${decision.state}, ${nextAction}, ${decision.owner}, ${JSON.stringify({ note: decision.note, decidedAt: now })}::jsonb)`;
  await sql`INSERT INTO audit_events (id, entity_type, entity_id, state, next_action, owner, payload)
    VALUES (${auditId}, 'story', ${decision.storyId}, ${decision.state}, ${nextAction}, ${decision.owner}, ${JSON.stringify({ action: "owner-decision", revisionId: decision.revisionId, note: decision.note, occurredAt: now })}::jsonb)`;

  return updated;
}
