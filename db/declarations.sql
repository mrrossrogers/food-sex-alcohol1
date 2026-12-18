CREATE TABLE declarations (
 id uuid primary key default gen_random_uuid(),
 alias varchar(24) not null, body varchar(280) not null check(length(trim(body))>0),
 consent_at timestamptz not null default now(),
 state text not null default 'pending' check(state in ('pending','public','hidden','rejected')),
 reported boolean not null default false,
 dhr varchar(280), responded timestamptz, reviewed timestamptz,
 version integer not null default 0
);

CREATE TABLE reactions (id uuid references declarations on delete cascade, visitor uuid, primary key(id,visitor));

CREATE TABLE review_log (event_id bigint generated always as identity primary key, declaration uuid references declarations on delete cascade, action text not null, occurred_at timestamptz not null default now());

CREATE TABLE board_settings(singleton boolean primary key check(singleton), accepting boolean not null);

INSERT INTO board_settings VALUES(true,true);

CREATE INDEX declaration_queue ON declarations(state, consent_at);

CREATE FUNCTION review_post(target uuid, expected integer, operation text, reply text) RETURNS boolean LANGUAGE plpgsql AS $$
BEGIN
 UPDATE declarations SET
 state=case operation when 'approve' then 'public' when 'reject' then 'rejected' when 'hide' then 'hidden' else state end,
 dhr=case when operation='respond' then trim(reply) else dhr end,
 responded=case when operation='respond' then now() else responded end,
 reported=case when operation in ('clear','hide') then false else reported end,
 reviewed=now(), version=version+1
 WHERE id=target AND version=expected AND (
 (operation in ('approve','reject') AND state='pending') OR
 (operation='hide' AND state='public') OR
 (operation='clear' AND reported) OR
 (operation='respond' AND state='public' AND length(trim(reply)) between 1 and 280));
 IF NOT FOUND THEN RETURN false; END IF;
 INSERT INTO review_log(declaration,action) values(target,operation);
 RETURN true;
END $$;
