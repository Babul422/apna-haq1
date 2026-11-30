-- Apna Haq — Supabase PostgreSQL Schema (Phase 2 Blueprint)
-- Designed for multi-user Worker & Employer workflows with Row Level Security (RLS).

create extension if not exists "pgcrypto";

-- 1. User Profiles (linked to Supabase auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('worker', 'employer')),
  full_name text not null,
  business_name text,
  phone text unique not null,
  preferred_language text not null default 'en' check (preferred_language in ('en', 'hi', 'kn', 'bn', 'ne')),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Work Agreements
create table if not exists public.agreements (
  id uuid primary key default gen_random_uuid(),
  reference_code text unique not null,
  worker_id uuid not null references public.profiles(id) on delete cascade,
  employer_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  daily_wage numeric(10, 2) not null check (daily_wage > 0),
  employer_reported_wage numeric(10, 2) not null check (employer_reported_wage > 0),
  agreed_days integer not null check (agreed_days > 0),
  payment_schedule text not null,
  conditions text,
  worker_confirmed boolean not null default false,
  employer_confirmed boolean not null default false,
  acknowledged_at timestamptz,
  status text not null default 'active' check (status in ('draft', 'active', 'completed', 'disputed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Daily Work & Attendance Records
create table if not exists public.work_records (
  id uuid primary key default gen_random_uuid(),
  agreement_id uuid not null references public.agreements(id) on delete cascade,
  worker_id uuid not null references public.profiles(id) on delete cascade,
  work_date date not null default current_date,
  day_number integer not null check (day_number > 0),
  wage numeric(10, 2) not null check (wage >= 0),
  status text not null default 'Worker Reported' check (status in ('Worker Reported', 'Employer Confirmed')),
  reported_at timestamptz not null default now(),
  confirmed_at timestamptz,
  unique (agreement_id, work_date)
);

-- 4. Payment, Advance & Approved Additional Earnings Ledger
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  agreement_id uuid not null references public.agreements(id) on delete cascade,
  worker_id uuid not null references public.profiles(id) on delete cascade,
  employer_id uuid not null references public.profiles(id) on delete cascade,
  type text not null check (type in ('payment', 'advance', 'approved_additional')),
  amount numeric(10, 2) not null check (amount > 0),
  note text,
  status text not null default 'Confirmed' check (status in ('Worker Reported', 'Confirmed')),
  occurred_at timestamptz not null default now()
);

-- Indexes for fast dashboard & ledger queries
create index if not exists idx_agreements_worker on public.agreements(worker_id);
create index if not exists idx_agreements_employer on public.agreements(employer_id);
create index if not exists idx_work_records_agreement_date on public.work_records(agreement_id, work_date desc);
create index if not exists idx_transactions_agreement_time on public.transactions(agreement_id, occurred_at desc);

-- Enable Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.agreements enable row level security;
alter table public.work_records enable row level security;
alter table public.transactions enable row level security;

-- Profiles RLS: users can read/update their own profile
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

-- Agreements RLS: visible to the worker or employer on the agreement
create policy "agreements_party_select" on public.agreements
  for select using (auth.uid() = worker_id or auth.uid() = employer_id);
create policy "agreements_party_insert" on public.agreements
  for insert with check (auth.uid() = worker_id or auth.uid() = employer_id);
create policy "agreements_party_update" on public.agreements
  for update using (auth.uid() = worker_id or auth.uid() = employer_id);

-- Work Records RLS: worker can insert their own; both parties can read; employer can confirm
create policy "work_records_party_select" on public.work_records
  for select using (
    exists (
      select 1 from public.agreements a
      where a.id = agreement_id and (a.worker_id = auth.uid() or a.employer_id = auth.uid())
    )
  );
create policy "work_records_worker_insert" on public.work_records
  for insert with check (auth.uid() = worker_id);
create policy "work_records_employer_confirm" on public.work_records
  for update using (
    exists (
      select 1 from public.agreements a
      where a.id = agreement_id and a.employer_id = auth.uid()
    )
  );

-- Transactions RLS: both parties can read; employer can record payments/advances
create policy "transactions_party_select" on public.transactions
  for select using (auth.uid() = worker_id or auth.uid() = employer_id);
create policy "transactions_employer_insert" on public.transactions
  for insert with check (auth.uid() = employer_id);
