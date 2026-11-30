-- Apna Haq — Hardened, Idempotent Supabase PostgreSQL Migration
-- Compatible with both empty databases and databases with pre-existing tables/data.

create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. TABLES (Non-destructive)
-- ============================================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'worker' check (role in ('worker', 'employer')),
  full_name text not null,
  business_name text,
  phone text unique,
  preferred_language text not null default 'en' check (preferred_language in ('en', 'hi', 'kn', 'bn', 'ne')),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.employer_invitations (
  id uuid primary key default pg_catalog.gen_random_uuid(),
  code_hash text unique not null,
  invited_email text,
  invited_phone text,
  business_name text,
  expires_at timestamptz not null,
  redeemed_by uuid references public.profiles(id) on delete set null,
  redeemed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.agreements (
  id uuid primary key default pg_catalog.gen_random_uuid(),
  reference_code text unique not null,
  worker_id uuid not null references public.profiles(id) on delete cascade,
  employer_id uuid not null references public.profiles(id) on delete cascade,
  created_by uuid references public.profiles(id) on delete set null,
  supersedes_agreement_id uuid references public.agreements(id) on delete set null,
  title text not null,
  daily_wage numeric(10, 2) not null check (daily_wage > 0),
  employer_reported_wage numeric(10, 2) not null check (employer_reported_wage > 0),
  agreed_days integer not null check (agreed_days > 0),
  payment_schedule text not null,
  conditions text,
  worker_confirmed boolean not null default false,
  employer_confirmed boolean not null default false,
  acknowledged_at timestamptz,
  status text not null default 'draft' check (status in ('draft', 'active', 'completed', 'disputed')),
  dispute_reason text,
  disputed_by uuid references public.profiles(id) on delete set null,
  disputed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.work_records (
  id uuid primary key default pg_catalog.gen_random_uuid(),
  agreement_id uuid not null references public.agreements(id) on delete cascade,
  worker_id uuid not null references public.profiles(id) on delete cascade,
  work_date date not null default current_date,
  day_number integer not null check (day_number > 0),
  wage numeric(10, 2) not null check (wage > 0),
  status text not null default 'Worker Reported' check (status in ('Worker Reported', 'Employer Confirmed')),
  reported_at timestamptz not null default now(),
  confirmed_at timestamptz,
  unique (agreement_id, work_date)
);

create table if not exists public.transactions (
  id uuid primary key default pg_catalog.gen_random_uuid(),
  agreement_id uuid not null references public.agreements(id) on delete cascade,
  worker_id uuid not null references public.profiles(id) on delete cascade,
  employer_id uuid not null references public.profiles(id) on delete cascade,
  type text not null check (type in ('payment', 'advance', 'approved_additional')),
  amount numeric(10, 2) not null check (amount > 0),
  note text,
  status text not null default 'Confirmed' check (status in ('Worker Reported', 'Confirmed')),
  occurred_at timestamptz not null default now()
);

-- ============================================================================
-- 2. IDEMPOTENT UPGRADES FOR PRE-EXISTING TABLES (No fabricated backfills)
-- ============================================================================

alter table public.profiles alter column phone drop not null;
alter table public.profiles alter column role set default 'worker';

alter table public.agreements alter column status set default 'draft';
alter table public.agreements add column if not exists created_by uuid references public.profiles(id) on delete set null;
alter table public.agreements add column if not exists supersedes_agreement_id uuid references public.agreements(id) on delete set null;
alter table public.agreements add column if not exists dispute_reason text;
alter table public.agreements add column if not exists disputed_by uuid references public.profiles(id) on delete set null;
alter table public.agreements add column if not exists disputed_at timestamptz;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'chk_agreements_distinct_parties'
      and conrelid = 'public.agreements'::regclass
  ) then
    alter table public.agreements
      add constraint chk_agreements_distinct_parties check (worker_id <> employer_id) not valid;
  end if;
end $$;

-- ============================================================================
-- 3. INDEXES
-- ============================================================================

create index if not exists idx_agreements_worker on public.agreements(worker_id);
create index if not exists idx_agreements_employer on public.agreements(employer_id);
create index if not exists idx_agreements_status on public.agreements(status);
create index if not exists idx_work_records_agreement_date on public.work_records(agreement_id, work_date desc);
create index if not exists idx_work_records_worker_date on public.work_records(worker_id, work_date desc);
create index if not exists idx_transactions_agreement_time on public.transactions(agreement_id, occurred_at desc);
create index if not exists idx_transactions_worker_time on public.transactions(worker_id, occurred_at desc);
create index if not exists idx_transactions_employer_time on public.transactions(employer_id, occurred_at desc);

-- ============================================================================
-- 4. FUNCTIONS & TRIGGERS
-- ============================================================================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_agreements_updated_at on public.agreements;
create trigger trg_agreements_updated_at
  before update on public.agreements
  for each row execute function public.set_updated_at();

create or replace function public.has_profile_role(p_user_id uuid, p_role text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = p_user_id and p.role = p_role
  );
$$;

revoke all on function public.has_profile_role(uuid, text) from public, anon;
grant execute on function public.has_profile_role(uuid, text) to authenticated;

-- Restricted counterparty profile lookup (excludes phone)
create or replace function public.get_agreement_counterparties(p_agreement_id uuid)
returns table (
  id uuid,
  role text,
  full_name text,
  business_name text,
  avatar_url text
)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, p.role, p.full_name, p.business_name, p.avatar_url
  from public.agreements a
  join public.profiles p on p.id in (a.worker_id, a.employer_id)
  where a.id = p_agreement_id
    and auth.uid() in (a.worker_id, a.employer_id);
$$;

revoke all on function public.get_agreement_counterparties(uuid) from public, anon;
grant execute on function public.get_agreement_counterparties(uuid) to authenticated;

-- Auto-provision profile on signup: ALWAYS 'worker' (ignores metadata role)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_lang text;
begin
  v_lang := case
    when (new.raw_user_meta_data ->> 'preferred_language') in ('en', 'hi', 'kn', 'bn', 'ne')
      then new.raw_user_meta_data ->> 'preferred_language'
    else 'en'
  end;

  insert into public.profiles (id, role, full_name, phone, preferred_language)
  values (
    new.id,
    'worker',
    coalesce(nullif(pg_catalog.btrim(new.raw_user_meta_data ->> 'full_name'), ''), 'Apna Haq User'),
    nullif(pg_catalog.btrim(coalesce(new.phone, new.raw_user_meta_data ->> 'phone')), ''),
    v_lang
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Admin/Backend-only employer invitation creation
create or replace function public.create_employer_invitation(
  p_invited_email text default null,
  p_invited_phone text default null,
  p_business_name text default null,
  p_ttl_hours integer default 72
)
returns table (
  invitation_id uuid,
  raw_code text,
  expires_at timestamptz
)
language plpgsql
security definer
set search_path = public, extensions, pg_catalog
as $$
declare
  v_raw_code text;
  v_hash text;
  v_expires timestamptz;
  v_id uuid;
begin
  if p_ttl_hours is null or p_ttl_hours < 1 or p_ttl_hours > 720 then
    raise exception 'TTL hours must be between 1 and 720';
  end if;

  v_raw_code := encode(gen_random_bytes(24), 'base64');
  v_hash := encode(digest(v_raw_code, 'sha256'), 'hex');
  v_expires := now() + make_interval(hours => p_ttl_hours);

  insert into public.employer_invitations (
    code_hash, invited_email, invited_phone, business_name, expires_at
  )
  values (
    v_hash,
    nullif(btrim(p_invited_email), ''),
    nullif(btrim(p_invited_phone), ''),
    nullif(btrim(p_business_name), ''),
    v_expires
  )
  returning id into v_id;

  return query select v_id, v_raw_code, v_expires;
end;
$$;

revoke all on function public.create_employer_invitation(text, text, text, integer) from public, anon, authenticated;
grant execute on function public.create_employer_invitation(text, text, text, integer) to service_role;

-- Authenticated user redeems a single-use invitation to become 'employer'
create or replace function public.redeem_employer_invitation(p_code text)
returns public.profiles
language plpgsql
security definer
set search_path = public, extensions, pg_catalog
as $$
declare
  v_uid uuid := auth.uid();
  v_hash text;
  v_invite public.employer_invitations;
  v_user_email text;
  v_user_phone text;
  v_profile public.profiles;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  if p_code is null or btrim(p_code) = '' then
    raise exception 'Invitation code is required';
  end if;

  v_hash := encode(digest(btrim(p_code), 'sha256'), 'hex');

  select u.email, u.phone into v_user_email, v_user_phone
  from auth.users u
  where u.id = v_uid;

  update public.employer_invitations ei
  set redeemed_by = v_uid,
      redeemed_at = now()
  where ei.code_hash = v_hash
    and ei.redeemed_by is null
    and ei.expires_at > now()
    and (ei.invited_email is null or lower(ei.invited_email) = lower(v_user_email))
    and (ei.invited_phone is null or ei.invited_phone = v_user_phone)
  returning * into v_invite;

  if not found then
    raise exception 'Invalid, expired, or already redeemed employer invitation';
  end if;

  perform set_config('app.internal_role_promotion', 'on', true);

  update public.profiles p
  set role = 'employer',
      business_name = coalesce(v_invite.business_name, p.business_name)
  where p.id = v_uid
  returning * into v_profile;

  return v_profile;
end;
$$;

revoke all on function public.redeem_employer_invitation(text) from public, anon;
grant execute on function public.redeem_employer_invitation(text) to authenticated;

-- Guard profile role updates
create or replace function public.guard_profile_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.id <> old.id then
    raise exception 'Profile id is immutable';
  end if;

  if new.role is distinct from old.role then
    if auth.uid() is not null
       and pg_catalog.current_setting('app.internal_role_promotion', true) is distinct from 'on' then
      raise exception 'Role cannot be modified directly';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_profiles_guard_update on public.profiles;
create trigger trg_profiles_guard_update
  before update on public.profiles
  for each row execute function public.guard_profile_update();

-- Guard agreement inserts
create or replace function public.guard_agreement_insert()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    return new;
  end if;

  if new.created_by is distinct from v_uid then
    raise exception 'created_by must match authenticated user';
  end if;

  if new.status <> 'draft'
     or new.acknowledged_at is not null
     or new.dispute_reason is not null
     or new.disputed_by is not null
     or new.disputed_at is not null then
    raise exception 'New agreements must start in draft without acknowledgement or dispute metadata';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_agreements_guard_insert on public.agreements;
create trigger trg_agreements_guard_insert
  before insert on public.agreements
  for each row execute function public.guard_agreement_insert();

-- Guard agreement updates, dispute workflow, wage alignment, and post-confirmation lock
create or replace function public.guard_agreement_update()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_terms_changed boolean;
begin
  if v_uid is null then
    return new;
  end if;

  -- 1. Immutable identity, party, and lineage columns
  if new.id <> old.id
     or new.reference_code <> old.reference_code
     or new.worker_id <> old.worker_id
     or new.employer_id <> old.employer_id
     or new.created_by is distinct from old.created_by
     or new.supersedes_agreement_id is distinct from old.supersedes_agreement_id then
    raise exception 'Agreement identity, parties, and lineage are immutable';
  end if;

  -- 2. Terminal / frozen states: completed and disputed agreements cannot be modified
  if old.status in ('completed', 'disputed') then
    raise exception 'Agreements in % status are immutable; create a new superseding agreement if needed', old.status;
  end if;

  v_terms_changed := (
    new.title is distinct from old.title
    or new.daily_wage is distinct from old.daily_wage
    or new.employer_reported_wage is distinct from old.employer_reported_wage
    or new.agreed_days is distinct from old.agreed_days
    or new.payment_schedule is distinct from old.payment_schedule
    or new.conditions is distinct from old.conditions
  );

  -- 3. Active / mutually confirmed phase
  if old.status = 'active' or (old.worker_confirmed and old.employer_confirmed) then
    if v_terms_changed
       or new.worker_confirmed is distinct from old.worker_confirmed
       or new.employer_confirmed is distinct from old.employer_confirmed
       or new.acknowledged_at is distinct from old.acknowledged_at then
      raise exception 'Confirmed agreement terms cannot be modified; dispute and create a superseding agreement';
    end if;

    if new.status = 'active' then
      if new.dispute_reason is distinct from old.dispute_reason
         or new.disputed_by is distinct from old.disputed_by
         or new.disputed_at is distinct from old.disputed_at then
        raise exception 'Dispute fields can only be set during active -> disputed transition';
      end if;
      return new;
    elsif new.status = 'disputed' then
      new.disputed_by := v_uid;
      new.disputed_at := pg_catalog.now();
      return new;
    elsif new.status = 'completed' then
      if v_uid <> old.employer_id then
        raise exception 'Only the employer can mark an active agreement completed';
      end if;
      if new.dispute_reason is distinct from old.dispute_reason
         or new.disputed_by is distinct from old.disputed_by
         or new.disputed_at is distinct from old.disputed_at then
        raise exception 'Cannot modify dispute fields when completing an agreement';
      end if;
      return new;
    else
      raise exception 'Invalid status transition from % to %', old.status, new.status;
    end if;
  end if;

  -- 4. Draft / negotiation phase (old.status = 'draft')
  if new.dispute_reason is distinct from old.dispute_reason
     or new.disputed_by is distinct from old.disputed_by
     or new.disputed_at is distinct from old.disputed_at then
    raise exception 'Dispute fields cannot be set on draft agreements';
  end if;

  if new.acknowledged_at is distinct from old.acknowledged_at then
    raise exception 'acknowledged_at is system-managed upon mutual confirmation';
  end if;

  if v_uid = old.worker_id then
    if new.employer_confirmed is distinct from old.employer_confirmed then
      raise exception 'Worker cannot modify employer confirmation';
    end if;
    if new.employer_reported_wage is distinct from old.employer_reported_wage then
      raise exception 'Worker cannot modify employer reported wage';
    end if;

    -- Reset employer_confirmed if shared terms changed OR worker changed daily_wage to a non-matching value
    if (new.title is distinct from old.title
        or new.agreed_days is distinct from old.agreed_days
        or new.payment_schedule is distinct from old.payment_schedule
        or new.conditions is distinct from old.conditions
        or (new.daily_wage is distinct from old.daily_wage
            and new.daily_wage <> old.employer_reported_wage)) then
      new.employer_confirmed := false;
    end if;
  elsif v_uid = old.employer_id then
    if new.worker_confirmed is distinct from old.worker_confirmed then
      raise exception 'Employer cannot modify worker confirmation';
    end if;

    -- Reset worker_confirmed if shared terms changed OR employer changed employer_reported_wage to a non-matching value
    if (new.title is distinct from old.title
        or new.agreed_days is distinct from old.agreed_days
        or new.payment_schedule is distinct from old.payment_schedule
        or new.conditions is distinct from old.conditions
        or (new.employer_reported_wage is distinct from old.employer_reported_wage
            and new.employer_reported_wage <> old.daily_wage)) then
      new.worker_confirmed := false;
    end if;
  else
    raise exception 'Unauthorized agreement update';
  end if;

  if new.worker_confirmed and new.employer_confirmed then
    if new.daily_wage <> new.employer_reported_wage then
      raise exception 'Cannot mutually confirm while daily_wage and employer_reported_wage differ';
    end if;
    new.status := 'active';
    new.acknowledged_at := pg_catalog.now();
  else
    if new.status <> 'draft' then
      raise exception 'Draft agreement cannot transition to % without mutual confirmation', new.status;
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_agreements_guard_update on public.agreements;
create trigger trg_agreements_guard_update
  before update on public.agreements
  for each row execute function public.guard_agreement_update();

-- Guard work_records updates (employer confirmation only)
create or replace function public.guard_work_record_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is null then
    return new;
  end if;

  if new.id <> old.id
     or new.agreement_id <> old.agreement_id
     or new.worker_id <> old.worker_id
     or new.work_date <> old.work_date
     or new.day_number <> old.day_number
     or new.wage <> old.wage
     or new.reported_at <> old.reported_at then
    raise exception 'Work record wage, date, worker, and agreement identity are immutable';
  end if;

  if old.status <> 'Worker Reported' or new.status <> 'Employer Confirmed' then
    raise exception 'Work records can only transition from Worker Reported to Employer Confirmed';
  end if;

  new.confirmed_at := coalesce(old.confirmed_at, pg_catalog.now());
  return new;
end;
$$;

drop trigger if exists trg_work_records_guard_update on public.work_records;
create trigger trg_work_records_guard_update
  before update on public.work_records
  for each row execute function public.guard_work_record_update();

-- ============================================================================
-- 5. LEAST-PRIVILEGE TABLE GRANTS & RLS POLICIES
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.employer_invitations enable row level security;
alter table public.agreements enable row level security;
alter table public.work_records enable row level security;
alter table public.transactions enable row level security;

-- Reset and apply least-privilege grants
revoke all on table public.profiles from public, anon, authenticated;
grant select on table public.profiles to authenticated;
grant update (full_name, business_name, phone, preferred_language, avatar_url) on table public.profiles to authenticated;

revoke all on table public.employer_invitations from public, anon, authenticated;
grant all on table public.employer_invitations to service_role;

revoke all on table public.agreements from public, anon, authenticated;
grant select, insert, update, delete on table public.agreements to authenticated;

revoke all on table public.work_records from public, anon, authenticated;
grant select, insert, update on table public.work_records to authenticated;

revoke all on table public.transactions from public, anon, authenticated;
grant select, insert on table public.transactions to authenticated;

-- PROFILES (own row only; counterparty fields via get_agreement_counterparties RPC)
drop policy if exists "profiles_select_self_or_counterparty" on public.profiles;
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select to authenticated
  using (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- AGREEMENTS
drop policy if exists "agreements_party_select" on public.agreements;
create policy "agreements_party_select" on public.agreements
  for select to authenticated
  using (auth.uid() = worker_id or auth.uid() = employer_id);

drop policy if exists "agreements_party_insert" on public.agreements;
create policy "agreements_party_insert" on public.agreements
  for insert to authenticated
  with check (
    created_by = auth.uid()
    and (auth.uid() = worker_id or auth.uid() = employer_id)
    and worker_id <> employer_id
    and status = 'draft'
    and acknowledged_at is null
    and dispute_reason is null
    and disputed_by is null
    and disputed_at is null
    and public.has_profile_role(worker_id, 'worker')
    and public.has_profile_role(employer_id, 'employer')
    and (auth.uid() = worker_id or worker_confirmed = false)
    and (auth.uid() = employer_id or employer_confirmed = false)
    and (
      supersedes_agreement_id is null
      or exists (
        select 1 from public.agreements prev
        where prev.id = supersedes_agreement_id
          and prev.status = 'disputed'
          and prev.worker_id = agreements.worker_id
          and prev.employer_id = agreements.employer_id
          and auth.uid() in (prev.worker_id, prev.employer_id)
      )
    )
  );

drop policy if exists "agreements_party_update" on public.agreements;
create policy "agreements_party_update" on public.agreements
  for update to authenticated
  using (auth.uid() = worker_id or auth.uid() = employer_id)
  with check (auth.uid() = worker_id or auth.uid() = employer_id);

drop policy if exists "agreements_draft_delete" on public.agreements;
create policy "agreements_draft_delete" on public.agreements
  for delete to authenticated
  using (status = 'draft' and created_by = auth.uid());

-- WORK RECORDS
drop policy if exists "work_records_party_select" on public.work_records;
create policy "work_records_party_select" on public.work_records
  for select to authenticated
  using (
    exists (
      select 1 from public.agreements a
      where a.id = agreement_id
        and (a.worker_id = auth.uid() or a.employer_id = auth.uid())
    )
  );

drop policy if exists "work_records_worker_insert" on public.work_records;
create policy "work_records_worker_insert" on public.work_records
  for insert to authenticated
  with check (
    auth.uid() = worker_id
    and status = 'Worker Reported'
    and confirmed_at is null
    and exists (
      select 1 from public.agreements a
      where a.id = agreement_id
        and a.worker_id = auth.uid()
        and a.status = 'active'
        and a.worker_confirmed = true
        and a.employer_confirmed = true
    )
  );

drop policy if exists "work_records_employer_confirm" on public.work_records;
create policy "work_records_employer_confirm" on public.work_records
  for update to authenticated
  using (
    status = 'Worker Reported'
    and exists (
      select 1 from public.agreements a
      where a.id = agreement_id and a.employer_id = auth.uid()
    )
  )
  with check (
    status = 'Employer Confirmed'
    and exists (
      select 1 from public.agreements a
      where a.id = agreement_id and a.employer_id = auth.uid()
    )
  );

-- TRANSACTIONS (Append-only)
drop policy if exists "transactions_party_select" on public.transactions;
create policy "transactions_party_select" on public.transactions
  for select to authenticated
  using (
    exists (
      select 1 from public.agreements a
      where a.id = agreement_id
        and (a.worker_id = auth.uid() or a.employer_id = auth.uid())
    )
  );

drop policy if exists "transactions_employer_insert" on public.transactions;
create policy "transactions_employer_insert" on public.transactions
  for insert to authenticated
  with check (
    auth.uid() = employer_id
    and status = 'Confirmed'
    and exists (
      select 1 from public.agreements a
      where a.id = agreement_id
        and a.employer_id = auth.uid()
        and a.worker_id = transactions.worker_id
        and a.status = 'active'
        and a.worker_confirmed = true
        and a.employer_confirmed = true
    )
  );
