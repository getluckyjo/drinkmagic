-- Admin dashboard: the three beta gates in one call.
-- Only the secret key (service_role) may run it; reviewers reach it through the server after
-- signing in, never from the browser. Signed-in users have no more rights than anon.

create function beta_gates() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'confirmed_backers', (
      select count(distinct backer_id) from pledges
      where confirmed_at is not null and cancelled_at is null),
    'confirmed_backers_7d', (
      select count(*) from (
        select backer_id from pledges
        where confirmed_at is not null and cancelled_at is null
        group by backer_id having min(confirmed_at) > now() - interval '7 days') b),
    'pledged_cents', (
      select coalesce(sum(amount_cents), 0) from pledges
      where confirmed_at is not null and cancelled_at is null),
    'confirmed_pledges', (
      select count(*) from pledges where confirmed_at is not null and cancelled_at is null),
    'unconfirmed_pledges', (
      select count(*) from pledges where confirmed_at is null and cancelled_at is null),
    'news_subscribers', (
      select count(*) from backers
      where news_opt_in and unsubscribed_at is null and email_confirmed_at is not null),
    'applying_orgs', (
      select count(distinct ein) from applications where status not in ('declined', 'withdrawn')),
    'applications', (select count(*) from applications)
  );
$$;

revoke execute on function beta_gates() from public, anon, authenticated;
grant execute on function beta_gates() to service_role;
