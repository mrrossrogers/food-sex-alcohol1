-- FSA editorial control room — durable Neon Postgres schema
-- Apply once to the Vercel-linked Neon database before enabling production writes.

CREATE TABLE IF NOT EXISTS issues (
  id text PRIMARY KEY,
  issue_number text NOT NULL UNIQUE,
  title text NOT NULL,
  state text NOT NULL,
  next_action text NOT NULL,
  owner text NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS stories (
  id text PRIMARY KEY,
  issue_id text REFERENCES issues(id) ON DELETE SET NULL,
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  section text NOT NULL CHECK (section IN ('Food', 'Sex', 'Alcohol')),
  issue_relationship text NOT NULL CHECK (issue_relationship IN ('issue-bound', 'inter-issue', 'parked')),
  state text NOT NULL,
  next_action text NOT NULL,
  owner text NOT NULL,
  due_date date NOT NULL,
  current_revision_id text,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS story_revisions (
  id text PRIMARY KEY,
  story_id text NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
  revision_number integer NOT NULL,
  content_hash text NOT NULL,
  is_current boolean NOT NULL DEFAULT false,
  state text NOT NULL,
  next_action text NOT NULL,
  owner text NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (story_id, revision_number)
);

CREATE TABLE IF NOT EXISTS sources (
  id text PRIMARY KEY,
  story_id text NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
  state text NOT NULL,
  next_action text NOT NULL,
  owner text NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS claims (
  id text PRIMARY KEY,
  story_id text NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
  state text NOT NULL,
  next_action text NOT NULL,
  owner text NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS rights_records (
  id text PRIMARY KEY,
  story_id text NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
  state text NOT NULL,
  next_action text NOT NULL,
  owner text NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS contributors (
  id text PRIMARY KEY,
  state text NOT NULL,
  next_action text NOT NULL,
  owner text NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS submissions (
  id text PRIMARY KEY,
  contributor_id text REFERENCES contributors(id) ON DELETE SET NULL,
  story_id text REFERENCES stories(id) ON DELETE SET NULL,
  state text NOT NULL,
  next_action text NOT NULL,
  owner text NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS submissions_state_idx ON submissions (state, created_at DESC);

CREATE TABLE IF NOT EXISTS media_assets (
  id text PRIMARY KEY,
  story_id text REFERENCES stories(id) ON DELETE SET NULL,
  issue_id text REFERENCES issues(id) ON DELETE SET NULL,
  state text NOT NULL,
  next_action text NOT NULL,
  owner text NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS review_decisions (
  id text PRIMARY KEY,
  story_id text NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
  revision_id text NOT NULL REFERENCES story_revisions(id) ON DELETE CASCADE,
  state text NOT NULL,
  next_action text NOT NULL,
  owner text NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS publication_deployments (
  id text PRIMARY KEY,
  story_id text REFERENCES stories(id) ON DELETE SET NULL,
  issue_id text REFERENCES issues(id) ON DELETE SET NULL,
  revision_id text REFERENCES story_revisions(id) ON DELETE SET NULL,
  state text NOT NULL,
  next_action text NOT NULL,
  owner text NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS distribution_packages (
  id text PRIMARY KEY,
  story_id text REFERENCES stories(id) ON DELETE SET NULL,
  issue_id text REFERENCES issues(id) ON DELETE SET NULL,
  state text NOT NULL,
  next_action text NOT NULL,
  owner text NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS performance_records (
  id text PRIMARY KEY,
  story_id text REFERENCES stories(id) ON DELETE SET NULL,
  issue_id text REFERENCES issues(id) ON DELETE SET NULL,
  state text NOT NULL,
  next_action text NOT NULL,
  owner text NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  recorded_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS audit_events (
  id text PRIMARY KEY,
  entity_type text NOT NULL,
  entity_id text NOT NULL,
  state text NOT NULL,
  next_action text NOT NULL,
  owner text NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS stories_issue_state_idx ON stories (issue_id, state);
CREATE INDEX IF NOT EXISTS stories_due_date_idx ON stories (due_date);
CREATE INDEX IF NOT EXISTS claims_story_idx ON claims (story_id);
CREATE INDEX IF NOT EXISTS rights_story_idx ON rights_records (story_id);
CREATE INDEX IF NOT EXISTS revisions_story_current_idx ON story_revisions (story_id, is_current);
CREATE INDEX IF NOT EXISTS audit_entity_idx ON audit_events (entity_type, entity_id, created_at DESC);
