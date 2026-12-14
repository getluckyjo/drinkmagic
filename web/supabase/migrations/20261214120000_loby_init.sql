-- LOBY schema, version 1: the beta (pledges, applications, public ledger).
-- Apply to the Supabase project in US East once it exists (see web/README.md).
--
-- Rules this schema enforces:
-- * Campaigns and everything on them are public once published; drafts are not.
-- * Who pledged is never public. Only per-campaign totals are, kept on the campaign row
--   by a trigger. Backers, pledges, applications and the email log are private.
-- * The website writes with the secret key from server actions. The public key can only read.

create extension if not exists citext;

-- Types -----------------------------------------------------------------------------------

create type nonprofit_type as enum ('501c3', '501c4');
create type campaign_status as enum (
  'draft', 'in_review', 'live', 'funded', 'closed', 'reporting', 'completed', 'paused', 'cancelled'
);
create type funding_mode as enum ('pledge', 'gift');
create type gov_level as enum ('federal', 'state', 'local');
create type budget_category as enum (
  'research', 'legal', 'lobbying', 'public_awareness', 'organizing', 'operations'
);
create type budget_tier as enum ('core', 'stretch');
create type milestone_status as enum ('planned', 'in_progress', 'done', 'missed', 'changed');
create type update_kind as enum ('news', 'milestone_report', 'budget_change', 'final_report');
create type ledger_kind as enum ('income', 'cost', 'founder_pay');
create type application_status as enum (
  'new', 'in_review', 'call_booked', 'approved', 'declined', 'withdrawn'
);

create function set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- Organizations and campaigns (public once a campaign is published) ----------------------

create table organizations (
  id uuid primary key default gen_random_uuid(),
  legal_name text not null,
  display_name text not null,
  ein text not null unique check (ein ~ '^[0-9]{2}-[0-9]{7}$'),
  nonprofit_type nonprofit_type not null,
  website text,
  state text not null check (char_length(state) = 2),
  irs_verified_on date,
  -- Private columns: not granted to the public role (see grants below).
  h_election boolean,
  stripe_account_id text,
  contact_email citext,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table campaigns (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  organization_id uuid not null references organizations (id),
  status campaign_status not null default 'draft',
  funding_mode funding_mode not null default 'pledge',
  title text not null,
  ask text not null,
  summary text not null,
  the_change text not null,
  why_now text not null,
  level gov_level not null,
  jurisdiction text not null,
  issues text[] not null default '{}',
  recipient_confirmed boolean not null default false,
  -- Kept up to date by triggers; never written by hand.
  raised_cents bigint not null default 0,
  backer_count integer not null default 0,
  published_on date,
  ends_on date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status in ('draft', 'in_review') or published_on is not null)
);
create index campaigns_org_idx on campaigns (organization_id);

create table campaign_people (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references campaigns (id) on delete cascade,
  position integer not null default 1,
  name text not null,
  role text not null,
  bio text,
  registered_lobbyist boolean not null default false
);
create index campaign_people_campaign_idx on campaign_people (campaign_id);

create table budget_lines (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references campaigns (id) on delete cascade,
  position integer not null default 1,
  title text not null,
  description text not null default '',
  category budget_category not null,
  amount_cents bigint not null check (amount_cents > 0),
  tier budget_tier not null default 'core'
);
create index budget_lines_campaign_idx on budget_lines (campaign_id);

create table milestones (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references campaigns (id) on delete cascade,
  position integer not null default 1,
  title text not null,
  deliverable text not null,
  due_on date not null,
  status milestone_status not null default 'planned',
  evidence_url text,
  reported_on date
);
create index milestones_campaign_idx on milestones (campaign_id);

create table campaign_updates (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references campaigns (id) on delete cascade,
  kind update_kind not null default 'news',
  title text not null,
  body text not null,
  author_name text not null,
  milestone_id uuid references milestones (id) on delete set null,
  published_on date,
  emailed_at timestamptz,
  created_at timestamptz not null default now()
);
create index campaign_updates_campaign_idx on campaign_updates (campaign_id);

create table spend_entries (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references campaigns (id) on delete cascade,
  budget_line_id uuid not null references budget_lines (id),
  description text not null,
  amount_cents bigint not null check (amount_cents > 0),
  spent_on date not null,
  evidence_url text,
  created_at timestamptz not null default now()
);
create index spend_entries_campaign_idx on spend_entries (campaign_id);

-- Every change to a published campaign's goal, budget or milestones, kept in public.
create table campaign_revisions (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references campaigns (id) on delete cascade,
  changed_on date not null default current_date,
  reason text not null,
  before jsonb not null,
  after jsonb not null,
  approved_by text not null
);
create index campaign_revisions_campaign_idx on campaign_revisions (campaign_id);

-- LOBY's own books (public) ---------------------------------------------------------------

create table ledger_entries (
  id uuid primary key default gen_random_uuid(),
  occurred_on date not null,
  kind ledger_kind not null,
  category text not null,
  description text not null,
  amount_cents bigint not null check (amount_cents >= 0),
  evidence_url text,
  created_at timestamptz not null default now()
);

-- Private: backers, pledges, applications, email log ---------------------------------------

create table backers (
  id uuid primary key default gen_random_uuid(),
  email citext not null unique,
  first_name text,
  state text check (state is null or char_length(state) = 2),
  email_confirmed_at timestamptz,
  news_opt_in boolean not null default false,
  -- One secret per backer for unsubscribe and preference links (stored as a hash).
  preferences_token_hash text unique,
  unsubscribed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table pledges (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references campaigns (id),
  backer_id uuid not null references backers (id) on delete cascade,
  amount_cents bigint not null check (amount_cents between 500 and 1000000),
  state text not null check (char_length(state) = 2),
  show_publicly boolean not null default false,
  -- Asked for LOBY's monthly ledger email; applied to the backer once the pledge is confirmed.
  wants_news boolean not null default false,
  -- Backer agreed to share their name and email with the nonprofit (Cal. reg 317(a)).
  share_with_org boolean not null default false,
  consent_text text not null,
  consented_at timestamptz not null,
  confirm_token_hash text unique,
  confirm_token_expires_at timestamptz,
  confirmed_at timestamptz,
  cancelled_at timestamptz,
  -- Set when the backer turns the pledge into a gift after launch.
  converted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (campaign_id, backer_id)
);
create index pledges_campaign_idx on pledges (campaign_id);

create table applications (
  id uuid primary key default gen_random_uuid(),
  status application_status not null default 'new',
  legal_name text not null,
  ein text not null check (ein ~ '^[0-9]{2}-[0-9]{7}$'),
  nonprofit_type nonprofit_type not null,
  website text,
  org_state text not null check (char_length(org_state) = 2),
  contact_name text not null,
  contact_role text not null,
  contact_email citext not null,
  contact_phone text,
  campaign_title text not null,
  the_change text not null,
  level gov_level not null,
  jurisdiction text not null,
  why_now text not null,
  budget_estimate_cents bigint not null check (budget_estimate_cents > 0),
  timeline text not null,
  advocacy_by text not null,
  h_election text,
  attestations jsonb not null,
  review_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table email_log (
  id uuid primary key default gen_random_uuid(),
  to_email citext not null,
  backer_id uuid references backers (id) on delete set null,
  campaign_id uuid references campaigns (id) on delete set null,
  template text not null,
  provider_id text,
  sent_at timestamptz not null default now()
);
create index email_log_backer_idx on email_log (backer_id, sent_at desc);

-- updated_at
create trigger organizations_updated before update on organizations
  for each row execute function set_updated_at();
create trigger campaigns_updated before update on campaigns
  for each row execute function set_updated_at();
create trigger backers_updated before update on backers
  for each row execute function set_updated_at();
create trigger pledges_updated before update on pledges
  for each row execute function set_updated_at();
create trigger applications_updated before update on applications
  for each row execute function set_updated_at();

-- Totals -----------------------------------------------------------------------------------

-- Confirmed, uncancelled pledges are the only ones that count.
create function refresh_campaign_totals(p_campaign uuid) returns void
language sql security definer set search_path = '' as $$
  update public.campaigns c set
    raised_cents = coalesce((
      select sum(p.amount_cents) from public.pledges p
      where p.campaign_id = c.id and p.confirmed_at is not null and p.cancelled_at is null
    ), 0),
    backer_count = (
      select count(*) from public.pledges p
      where p.campaign_id = c.id and p.confirmed_at is not null and p.cancelled_at is null
    )
  where c.id = p_campaign and c.funding_mode = 'pledge';
$$;

create function pledges_refresh_totals() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform public.refresh_campaign_totals(coalesce(new.campaign_id, old.campaign_id));
  return null;
end $$;

create trigger pledges_totals after insert or update or delete on pledges
  for each row execute function pledges_refresh_totals();

-- People who have confirmed at least one pledge. The only public number about backers.
create function confirmed_backer_count() returns bigint
language sql stable security definer set search_path = '' as $$
  select count(distinct backer_id) from public.pledges
  where confirmed_at is not null and cancelled_at is null;
$$;

-- Supabase grants new functions to the public roles by default, so revoke them by name.
revoke execute on function set_updated_at() from public, anon, authenticated;
revoke execute on function refresh_campaign_totals(uuid) from public, anon, authenticated;
revoke execute on function pledges_refresh_totals() from public, anon, authenticated;
revoke execute on function confirmed_backer_count() from public;
grant execute on function confirmed_backer_count() to anon, authenticated;

-- Row-level security -------------------------------------------------------------------------

alter table organizations enable row level security;
alter table campaigns enable row level security;
alter table campaign_people enable row level security;
alter table budget_lines enable row level security;
alter table milestones enable row level security;
alter table campaign_updates enable row level security;
alter table spend_entries enable row level security;
alter table campaign_revisions enable row level security;
alter table ledger_entries enable row level security;
alter table backers enable row level security;
alter table pledges enable row level security;
alter table applications enable row level security;
alter table email_log enable row level security;

create function is_public_campaign(p_campaign uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.campaigns
    where id = p_campaign and status not in ('draft', 'in_review')
  );
$$;
revoke execute on function is_public_campaign(uuid) from public;
grant execute on function is_public_campaign(uuid) to anon, authenticated;

create policy "Published campaigns are public" on campaigns
  for select to anon, authenticated
  using (status not in ('draft', 'in_review'));

create policy "Organizations with a published campaign are public" on organizations
  for select to anon, authenticated
  using (exists (
    select 1 from campaigns c
    where c.organization_id = organizations.id and c.status not in ('draft', 'in_review')
  ));

create policy "People on published campaigns are public" on campaign_people
  for select to anon, authenticated using (is_public_campaign(campaign_id));
create policy "Budgets of published campaigns are public" on budget_lines
  for select to anon, authenticated using (is_public_campaign(campaign_id));
create policy "Milestones of published campaigns are public" on milestones
  for select to anon, authenticated using (is_public_campaign(campaign_id));
create policy "Published updates are public" on campaign_updates
  for select to anon, authenticated
  using (published_on is not null and is_public_campaign(campaign_id));
create policy "Spending on published campaigns is public" on spend_entries
  for select to anon, authenticated using (is_public_campaign(campaign_id));
create policy "Revisions of published campaigns are public" on campaign_revisions
  for select to anon, authenticated using (is_public_campaign(campaign_id));
create policy "LOBY's ledger is public" on ledger_entries
  for select to anon, authenticated using (true);

-- backers, pledges, applications and email_log have no policies: the public role sees nothing.

-- Grants: read-only for the public role, and only the public columns of organizations ------

revoke all on all tables in schema public from anon, authenticated;

grant select on campaigns, campaign_people, budget_lines, milestones, campaign_updates,
  spend_entries, campaign_revisions, ledger_entries to anon, authenticated;

grant select (id, legal_name, display_name, ein, nonprofit_type, website, state, irs_verified_on)
  on organizations to anon, authenticated;
