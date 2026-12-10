-- Blog Engine for n8n: Supabase schema
-- Run once in a NEW Supabase project (SQL editor). Everything is private: RLS is on and only
-- n8n's service-role key reads and writes. Never expose the service-role key in a browser.

create extension if not exists pg_cron;
create extension if not exists pgcrypto;

-- 1. Voices you follow (people, firms or publications)
create table sources (
  id              uuid primary key default gen_random_uuid(),
  name            text not null,                 -- "Jane Doe", exactly as it should appear in credits
  kind            text not null default 'person' check (kind in ('person','firm','publication')),
  homepage_url    text,
  rss_url         text,                          -- null = found by the per-voice web search instead
  linkedin_url    text,
  linkedin_handle text,                          -- shown as "Name on LinkedIn" links in the approval email
  linkedin_urn    text,                          -- urn:li:person:... or urn:li:organization:N, makes a real @mention
  role_org        text,
  active          boolean not null default true, -- false = never researched, but can still be @mentioned
  notes           text,                          -- put "web search" here to force a web search even with a feed
  created_at      timestamptz not null default now()
);

-- 2. Every piece harvested from those voices
create table source_items (
  id             uuid primary key default gen_random_uuid(),
  source_id      uuid references sources(id),
  url            text not null unique,
  title          text not null,
  author_name    text not null,
  published_at   timestamptz,
  summary        text,
  found_via      text not null check (found_via in ('rss','web','author')),
  link_status    int,                            -- last HTTP status of the link check
  author_on_page boolean,                        -- the author's name was found on the page
  checked_at     timestamptz,
  created_at     timestamptz not null default now()
);
create index on source_items (published_at desc);

-- 3. Links you forward during the week (used first in the next article)
create table references_inbox (
  id              uuid primary key default gen_random_uuid(),
  url             text,
  note            text,
  channel         text not null check (channel in ('email','voice','chat')),
  source_item_id  uuid references source_items(id),
  used_in_article uuid,
  received_at     timestamptz not null default now()
);

-- 4. Your thoughts: each lives exactly 4 months, then is deleted
create table thoughts (
  id         uuid primary key default gen_random_uuid(),
  body       text not null,
  channel    text not null check (channel in ('email','voice','chat')),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '4 months')
);
-- Workflows read ONLY this view, so an expired thought can never be used.
create view live_thoughts as select * from thoughts where expires_at > now();
select cron.schedule('blog_engine_expire_thoughts', '15 8 * * *',
  $$delete from thoughts where expires_at <= now()$$);

-- 5. Articles and their life cycle
create table articles (
  id                uuid primary key default gen_random_uuid(),
  approval_code     text not null unique,        -- 6 characters, travels in every email subject as #CODE
  status            text not null default 'researching' check (status in
                    ('researching','drafted','verified','awaiting_approval','changes_requested',
                     'approved','published','rejected','removed','failed_verification')),
  urgent            boolean not null default false,
  title             text,
  body_md           text,                        -- website version, with [[S:<source_item id>]] citation tags
  linkedin_text     text,                        -- LinkedIn version, same tags
  hashtags          text[],
  mentions          jsonb,
  image_id          uuid,
  image_status      text,                        -- awaiting_pick | final
  image_round       int not null default 0,
  image_feedback    text,
  version           int not null default 1,
  wix_post_id       text,
  linkedin_post_urn text,
  published_at      timestamptz,
  removed_at        timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create table article_versions (
  article_id    uuid references articles(id) on delete cascade,
  version       int not null,
  title         text, body_md text, linkedin_text text,
  hashtags      text[],
  reason        text,
  created_at    timestamptz not null default now(),
  primary key (article_id, version)
);

-- 6. Which claim cites which verified source (the writer may cite ONLY these ids)
create table article_citations (
  id             uuid primary key default gen_random_uuid(),
  article_id     uuid not null references articles(id) on delete cascade,
  source_item_id uuid not null references source_items(id),
  claim          text not null,
  verified       boolean not null default false,
  verified_at    timestamptz
);

-- 7. Images: licensed stock, your own upload, or AI-generated after the text is approved
create table images (
  id             uuid primary key default gen_random_uuid(),
  origin         text not null check (origin in ('envato','author_upload','ai_generated')),
  envato_item_id text,
  licence_code   text,
  article_id     uuid references articles(id) on delete cascade,
  round          int,
  option_no      int,
  stage          text check (stage in ('draft','final')),
  variant        text,                           -- draft | wix | linkedin
  model          text,
  prompt         text,
  concept        text,
  storage_path   text not null,
  public_url     text,
  alt_text       text,
  cost_usd       numeric,
  chosen         boolean not null default false,
  created_at     timestamptz not null default now(),
  check (origin <> 'envato' or (envato_item_id is not null and licence_code is not null))
);
alter table articles add constraint articles_image_id_fkey foreign key (image_id) references images(id);

-- 8. "Called it" tracker: your published predictions
create table predictions (
  id           uuid primary key default gen_random_uuid(),
  article_id   uuid not null references articles(id),
  claim        text not null,
  made_on      date not null,
  status       text not null default 'open' check (status in ('open','came_true','retired')),
  evidence_url text,
  confirmed_on date
);

-- 9. Every command from email / voice / chat (audit trail)
create table commands_log (
  id         uuid primary key default gen_random_uuid(),
  channel    text not null check (channel in ('email','voice','chat')),
  sender     text not null,
  subject    text,
  raw_text   text,
  intent     text,
  article_id uuid references articles(id),
  result     text,
  created_at timestamptz not null default now()
);

-- 10. Cost of every model call
create table llm_runs (
  id         bigserial primary key,
  agent      text not null,
  model      text not null,
  article_id uuid references articles(id),
  tokens_in  int, tokens_out int,
  cost_usd   numeric,
  created_at timestamptz not null default now()
);

-- Security: RLS on everything, no policies = only the service-role key can read/write.
alter table sources enable row level security;
alter table source_items enable row level security;
alter table references_inbox enable row level security;
alter table thoughts enable row level security;
alter table articles enable row level security;
alter table article_versions enable row level security;
alter table article_citations enable row level security;
alter table images enable row level security;
alter table predictions enable row level security;
alter table commands_log enable row level security;
alter table llm_runs enable row level security;

-- Image storage: a PUBLIC bucket, because LinkedIn and Wix fetch the final images by URL
-- and the approval emails show them inline. Do not put anything private in it.
insert into storage.buckets (id, name, public) values ('blog-engine-images', 'blog-engine-images', true)
on conflict (id) do nothing;

-- Example voices (edit, then run). rss_url null = the cycle web-searches this person.
-- insert into sources (name, homepage_url, rss_url, linkedin_handle) values
--   ('Jane Doe', 'https://janedoe.example', 'https://janedoe.example/feed', 'janedoe'),
--   ('John Roe', 'https://johnroe.example', null, 'johnroe');
