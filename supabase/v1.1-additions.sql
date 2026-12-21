-- =====================================================================
-- Blog Engine for n8n 1.1 additions.
-- Fresh install: schema.sql already includes this file's content at the end.
-- Upgrading from 1.0: run ONLY this file in the Supabase SQL editor.
-- =====================================================================

-- 1) Request log: every email becomes a numbered request (R-1, R-2, ...)
create table if not exists requests (
  id           bigserial primary key,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  channel      text not null default 'email',
  subject      text,
  body         text,
  action       text,
  summary      text,
  instructions text,
  own_thought  text,
  state        text not null default 'received'
               check (state in ('received','working','waiting_on_author','draft_sent','done','failed','cancelled')),
  article_id   uuid references articles(id) on delete set null,
  related_to   bigint references requests(id) on delete set null,
  note         text,
  reply_text   text,
  is_test      boolean not null default false,
  alerted_at   timestamptz
);

-- 2) Memory the writers read on every run (models have no memory of their own)
create table if not exists memory_notes (
  id         uuid primary key default gen_random_uuid(),
  no         bigint not null unique,           -- the number used by "FORGET n"
  kind       text not null check (kind in ('profile','standing_rule','core_value','image_style','house_rule')),
  post_type  text check (post_type in ('industry','learning','book_review')),  -- null = all post types
  body       text not null,
  source     text not null default 'setup',
  active     boolean not null default true,
  sort       int not null default 0,
  created_at timestamptz not null default now()
);

-- 3) Your published history, so new posts can link back and avoid repeating hooks
create table if not exists past_posts (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  url          text unique,
  published_at timestamptz,
  excerpt      text,
  category     text,
  hook         text,
  origin       text not null check (origin in ('wix_import','engine')),
  article_id   uuid references articles(id) on delete set null,
  wix_post_id  text unique,
  created_at   timestamptz not null default now()
);

-- 4) New columns on existing tables
alter table articles add column if not exists post_type text not null default 'industry';
alter table articles add column if not exists input_text text;
alter table articles add column if not exists subject text;
alter table articles add column if not exists meta jsonb not null default '{}'::jsonb;
alter table articles add column if not exists wix_category text;
alter table articles add column if not exists request_id bigint references requests(id) on delete set null;
do $$ begin
  alter table articles add constraint articles_post_type_check check (post_type in ('industry','learning','book_review'));
exception when duplicate_object then null; end $$;
alter table commands_log add column if not exists request_id bigint;
alter table commands_log add column if not exists reply_text text;

alter table requests enable row level security;
alter table memory_notes enable row level security;
alter table past_posts enable row level security;

-- 5) Functions the intake orchestrator and the watchdog call
create or replace function blog_engine_refresh_requests() returns void
language sql security definer set search_path = public as $$
  update articles a set request_id = r.id
    from requests r
   where r.action = 'personal' and r.state = 'working' and a.request_id is null
     and a.post_type in ('learning','book_review') and a.created_at between r.created_at and r.created_at + interval '90 minutes'
     and not exists (select 1 from articles b where b.request_id = r.id);
  update requests r set state = case when a.status in ('awaiting_approval','approved','published') then 'draft_sent' else 'failed' end,
         article_id = a.id, updated_at = now(),
         note = coalesce(r.note,'') || case when a.status in ('awaiting_approval','approved','published') then '' else ' Draft blocked by fact-check.' end
    from articles a
   where a.request_id = r.id and r.state in ('received','working');
  update requests r set state = 'done', updated_at = now()
    from articles a
   where r.article_id = a.id and r.state = 'working'
     and ((r.action = 'images' and a.image_status is not null and a.updated_at > r.created_at + interval '30 seconds')
       or (r.action = 'publish' and a.wix_post_id is not null));
  update requests r set state = 'done', updated_at = now()
    from articles a
   where r.article_id = a.id and r.state = 'draft_sent' and a.status in ('published','rejected');
$$;

create or replace function blog_engine_ctx(ref bigint default null, tests boolean default false) returns jsonb
language plpgsql security definer set search_path = public as $$
declare out jsonb;
begin
  perform blog_engine_refresh_requests();
  select jsonb_build_object(
    'open_requests', coalesce((select jsonb_agg(x order by x.id desc) from (
        select r.id, r.created_at, r.action, r.summary, r.state, r.note, a.approval_code, a.title
          from requests r left join articles a on a.id = r.article_id
         where r.state in ('received','working','waiting_on_author','draft_sent') and (not r.is_test or tests)
         order by r.id desc limit 15) x), '[]'::jsonb),
    'referenced', (select to_jsonb(x) from (
        select r.id, r.created_at, r.action, r.summary, r.state, r.note, left(r.body, 4000) body, r.instructions, r.own_thought, left(r.reply_text, 1500) reply, a.approval_code, a.title, a.status article_status
          from requests r left join articles a on a.id = r.article_id where r.id = ref) x),
    'recent_requests', coalesce((select jsonb_agg(x order by x.id desc) from (
        select r.id, r.created_at, r.action, r.summary, r.state, left(r.body, 1500) body, left(r.instructions, 600) instructions, left(r.own_thought, 1500) own_thought, left(r.reply_text, 500) reply, r.note, a.approval_code
          from requests r left join articles a on a.id = r.article_id
         where r.created_at > now() - interval '21 days' and (not r.is_test or tests)
         order by r.id desc limit 10) x), '[]'::jsonb),
    'drafts', coalesce((select jsonb_agg(x order by x.created_at desc) from (
        select approval_code, title, status, image_status, post_type, created_at, request_id from articles
         where created_at > now() - interval '30 days' order by created_at desc limit 8) x), '[]'::jsonb),
    'rules', coalesce((select jsonb_agg(x order by x.no) from (
        select no, kind, post_type, left(body, 400) body from memory_notes where active and kind in ('standing_rule','house_rule','image_style')) x), '[]'::jsonb),
    'profile', coalesce((select jsonb_agg(left(body, 300) order by no) from memory_notes where active and kind = 'profile'), '[]'::jsonb)
  ) into out;
  return out;
end $$;

create or replace function blog_engine_new_request(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare rid bigint;
begin
  insert into requests (channel, subject, body, action, summary, instructions, own_thought, state, article_id, related_to, note, is_test)
  values (coalesce(p->>'channel','email'), p->>'subject', p->>'body', p->>'action', p->>'summary', nullif(p->>'instructions',''), nullif(p->>'own_thought',''),
          coalesce(p->>'state','received'), nullif(p->>'article_id','')::uuid, nullif(p->>'related_to','')::bigint, nullif(p->>'note',''), coalesce((p->>'is_test')::boolean, false))
  returning id into rid;
  if nullif(p->>'close_related','') is not null and nullif(p->>'related_to','') is not null then
    update requests set state = p->>'close_related', updated_at = now(), note = coalesce(note,'') || ' Continued in R-' || rid || '.'
     where id = (p->>'related_to')::bigint and state in ('waiting_on_author','failed','received');
  end if;
  if p ? 'cost' and coalesce(p->'cost'->>'model','') <> '' then
    insert into llm_runs (agent, model, tokens_in, tokens_out, cost_usd, article_id)
    values ('orchestrator', p->'cost'->>'model', (p->'cost'->>'tokens_in')::int, (p->'cost'->>'tokens_out')::int, (p->'cost'->>'cost_usd')::numeric, nullif(p->>'article_id','')::uuid);
  end if;
  return jsonb_build_object('id', rid);
end $$;

create or replace function blog_engine_stuck_requests(minutes int default 30) returns jsonb
language plpgsql security definer set search_path = public as $$
declare out jsonb;
begin
  perform blog_engine_refresh_requests();
  with s as (
    update requests set alerted_at = now()
     where state in ('received','working') and alerted_at is null and not is_test
       and updated_at < now() - make_interval(mins => minutes)
    returning id, created_at, action, summary, state)
  select coalesce(jsonb_agg(s order by s.id), '[]'::jsonb) into out from s;
  return out;
end $$;

-- Only the service role may call these functions.
revoke all on function blog_engine_ctx(bigint, boolean), blog_engine_new_request(jsonb), blog_engine_stuck_requests(int), blog_engine_refresh_requests() from public, anon, authenticated;
