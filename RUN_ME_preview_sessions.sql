-- Anonymous preview allowance.
--
-- A visitor may watch a few pieces of work before the access gate asks for
-- anything. The count has to live on the server: the video link itself comes
-- from the portfolio-viewer function, so a counter in the browser would be
-- advice, not a limit.
--
-- One row per fresh browser. The item ids already watched are kept so that
-- re-opening the same piece does not spend a second preview.

create table if not exists public.portfolio_preview_sessions (
  id uuid primary key default gen_random_uuid(),
  item_ids text[] not null default '{}',
  ip_hash text,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);

create index if not exists portfolio_preview_sessions_ip_hash_idx
  on public.portfolio_preview_sessions (ip_hash, created_at desc);

create index if not exists portfolio_preview_sessions_created_at_idx
  on public.portfolio_preview_sessions (created_at desc);

-- Only the service role touches this table; the edge function holds that key.
-- No policies are added, so with RLS on, anon and authenticated see nothing.
alter table public.portfolio_preview_sessions enable row level security;

revoke all on public.portfolio_preview_sessions from anon, authenticated;

comment on table public.portfolio_preview_sessions is
  'Anonymous portfolio preview allowance. Written only by the portfolio-viewer edge function via the service role.';
