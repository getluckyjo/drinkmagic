-- LOBY schema, version 2: rate limits and the daily clean-up promised in the privacy notice.
-- Apply after 20261214120000_loby_init.sql.

-- Rate limits ------------------------------------------------------------------------------
-- One row per (form, visitor) key. The key is a hash: no IP address is ever stored.

create table rate_limits (
  key text primary key,
  window_start timestamptz not null default now(),
  hits integer not null default 1
);
alter table rate_limits enable row level security;
-- New tables get Supabase's default grants, so take them away: only the secret key may touch this.
revoke all on rate_limits from anon, authenticated;

-- Counts one hit and says whether it is within the limit. Fixed window, atomic under concurrency.
create function hit_rate_limit(p_key text, p_max integer, p_window_seconds integer) returns boolean
language sql security definer set search_path = '' as $$
  insert into public.rate_limits as r (key, window_start, hits)
  values (p_key, now(), 1)
  on conflict (key) do update set
    window_start = case
      when r.window_start <= now() - make_interval(secs => p_window_seconds) then now()
      else r.window_start end,
    hits = case
      when r.window_start <= now() - make_interval(secs => p_window_seconds) then 1
      else r.hits + 1 end
  returning hits <= p_max;
$$;

-- Clean-up ---------------------------------------------------------------------------------
-- Run once a day (web/app/api/cron/cleanup). Deletes:
-- * pledges never confirmed, 30 days after the backer last submitted them;
-- * backers left with no pledges who never confirmed an email, with their email log;
-- * rate-limit rows older than a day.

create function purge_expired_data() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  n_pledges integer;
  n_backers integer;
  n_emails integer;
  n_limits integer;
begin
  delete from public.pledges
  where confirmed_at is null and consented_at < now() - interval '30 days';
  get diagnostics n_pledges = row_count;

  with gone as (
    delete from public.backers b
    where b.email_confirmed_at is null
      and b.created_at < now() - interval '30 days'
      and not exists (select 1 from public.pledges p where p.backer_id = b.id)
    returning b.id, b.email
  ), logs as (
    delete from public.email_log l
    using gone
    where l.backer_id = gone.id or l.to_email = gone.email
    returning 1
  )
  select (select count(*) from gone), (select count(*) from logs) into n_backers, n_emails;

  delete from public.rate_limits where window_start < now() - interval '1 day';
  get diagnostics n_limits = row_count;

  return jsonb_build_object(
    'pledges', n_pledges, 'backers', n_backers, 'emails', n_emails, 'rate_limits', n_limits
  );
end $$;

revoke execute on function hit_rate_limit(text, integer, integer) from public, anon, authenticated;
revoke execute on function purge_expired_data() from public, anon, authenticated;
