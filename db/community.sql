create schema fsa_community;
revoke all on schema fsa_community from public;
create table fsa_community.settings (singleton boolean primary key check(singleton), accepting boolean not null default false);
insert into fsa_community.settings values(true,false);
create table fsa_community.posts (
id uuid primary key default gen_random_uuid(), parent uuid references fsa_community.posts on delete cascade,
alias text not null check(length(alias) between 1 and 24),
fields jsonb not null check(jsonb_array_length(fields)=case when parent is null then 3 else 1 end),
created timestamptz not null default now(), reuse boolean not null default false, choice boolean not null default false,
fingerprint text unique not null, receipt_hash text not null, hidden boolean not null default false,
reply text, consent_at timestamptz not null default now());
create index community_recent on fsa_community.posts(created desc);
create index community_thread on fsa_community.posts(parent);
create table fsa_community.likes(post uuid references fsa_community.posts on delete cascade, visitor text,primary key(post,visitor));
create table fsa_community.reports(post uuid references fsa_community.posts on delete cascade, visitor text,primary key(post,visitor));
create table fsa_community.limits(bucket text primary key, hits int not null, expires timestamptz not null);
revoke all on all tables in schema fsa_community from public;
