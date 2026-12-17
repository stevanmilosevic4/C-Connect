-- ============================================================
-- C>Connect — Supabase schema (vertical slice: ambassador submissions)
-- Paste this whole file into the Supabase SQL editor and run it once.
--
-- DEMO-GRADE SECURITY: there is no auth yet, so the policies below let the
-- public `anon` key insert / read / review submissions. This is intentional
-- for the shareable no-login prototype. When real auth lands, replace these
-- policies with per-user / role-scoped rules.
-- ============================================================

-- 1) Submissions table -------------------------------------------------------
create table if not exists public.submissions (
  id              uuid primary key default gen_random_uuid(),
  kind            text not null check (kind in ('video', 'reimbursement')),
  ambassador_name text,
  role            text,
  title           text,
  note            text,
  amount          numeric,
  file_path       text,                         -- path inside the `submissions` bucket
  status          text not null default 'pending'
                    check (status in ('pending', 'approved', 'declined')),
  reviewed_by     text,
  created_at      timestamptz not null default now(),
  reviewed_at     timestamptz
);

create index if not exists submissions_status_idx on public.submissions (status, created_at desc);

alter table public.submissions enable row level security;

-- demo policies (replace when auth is added) --------------------------------
drop policy if exists "demo anon insert submissions" on public.submissions;
create policy "demo anon insert submissions"
  on public.submissions for insert to anon with check (true);

drop policy if exists "demo anon select submissions" on public.submissions;
create policy "demo anon select submissions"
  on public.submissions for select to anon using (true);

drop policy if exists "demo anon update submissions" on public.submissions;
create policy "demo anon update submissions"
  on public.submissions for update to anon using (true) with check (true);

-- 2) Storage bucket for the uploaded files -----------------------------------
insert into storage.buckets (id, name, public)
values ('submissions', 'submissions', false)
on conflict (id) do nothing;

-- demo storage policies (replace when auth is added) -------------------------
drop policy if exists "demo anon upload submissions" on storage.objects;
create policy "demo anon upload submissions"
  on storage.objects for insert to anon
  with check (bucket_id = 'submissions');

drop policy if exists "demo anon read submissions" on storage.objects;
create policy "demo anon read submissions"
  on storage.objects for select to anon
  using (bucket_id = 'submissions');

-- ============================================================
-- 3) Points system (see docs/POINTS.md)
-- The app mirrors every ledger entry and redemption here when the backend is
-- configured. Points are NEVER cash (non-profit) — they are redeemed for gift
-- cards, merch, experiences and level perks, fulfilled in one monthly batch.
-- ============================================================

-- Every earn event. status: pending → approved / declined.
-- locked = counts toward the level, not spendable until an outcome happens
-- (schools & leads — anti-fraud).
create table if not exists public.points_ledger (
  id          text primary key,
  person      text not null,                     -- ambassador id (→ auth user id later)
  activity    text not null,                     -- key from src/points.js ACTIVITIES
  points      integer not null check (points >= 0),
  status      text not null default 'pending'
                check (status in ('pending', 'approved', 'declined')),
  verify_by   text check (verify_by in ('auto', 'school', 'supervisor', 'marketing', 'rm')),
  locked      boolean not null default false,
  escalated   boolean not null default false,
  note        text,
  evidence    text,
  reviewer    text,
  reason      text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists points_ledger_person_idx on public.points_ledger (person, created_at desc);
create index if not exists points_ledger_queue_idx on public.points_ledger (status, verify_by);

-- Rewards store requests. requested → fulfilled (monthly batch) / cancelled.
create table if not exists public.redemptions (
  id          text primary key,
  person      text not null,
  reward      text not null,                     -- key from src/points.js REWARD_CATALOG
  points      integer not null check (points >= 0),
  status      text not null default 'requested'
                check (status in ('requested', 'fulfilled', 'cancelled')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists redemptions_status_idx on public.redemptions (status, created_at);

-- Balances per person (lifetime drives the level; balance is spendable).
create or replace view public.points_balances as
select p.person,
  coalesce(sum(p.points) filter (where p.status = 'approved'), 0)                    as lifetime,
  coalesce(sum(p.points) filter (where p.status = 'approved' and p.locked), 0)       as locked,
  coalesce(sum(p.points) filter (where p.status = 'pending'), 0)                     as pending,
  coalesce(sum(p.points) filter (where p.status = 'approved' and not p.locked), 0)
    - coalesce((select sum(r.points) from public.redemptions r
                where r.person = p.person and r.status <> 'cancelled'), 0)           as balance
from public.points_ledger p
group by p.person;

alter table public.points_ledger enable row level security;
alter table public.redemptions enable row level security;

-- demo policies (replace when auth is added: ambassadors insert/read their own
-- rows; supervisors update 'supervisor' rows; RM/admin everything) -------------
drop policy if exists "demo anon all points_ledger" on public.points_ledger;
create policy "demo anon all points_ledger"
  on public.points_ledger for all to anon using (true) with check (true);

drop policy if exists "demo anon all redemptions" on public.redemptions;
create policy "demo anon all redemptions"
  on public.redemptions for all to anon using (true) with check (true);
