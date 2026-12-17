-- LOBY schema, version 4: email preferences. Apply after 20261217090000_admin_gates.sql.
--
-- Who gets what (enforced by the code that sends, kept here so it lives with the data):
-- * Campaign updates go to a backer for a pledge only if the pledge is confirmed and not
--   cancelled, the pledge's updates_opt_out_at is null, and the backer's unsubscribed_at is null.
-- * LOBY's monthly ledger goes only to backers with news_opt_in and no unsubscribed_at.
-- * The one email when gifts open goes for confirmed, uncancelled pledges, unless the backer
--   has unsubscribed from everything.
-- * Receipts, and notices that change a backer's pledge or gift (a campaign paused or
--   cancelled, a refund), always go.
--
-- Links in emails carry a signed token (web/lib/backer-link.ts), so nothing new is stored for
-- them; backers.preferences_token_hash stays unused.

alter table pledges add column updates_opt_out_at timestamptz;

comment on column pledges.updates_opt_out_at is
  'When the backer stopped this campaign''s update emails; null means they get them.';
comment on column backers.unsubscribed_at is
  'When the backer unsubscribed from everything; cleared when they opt back in or confirm a new pledge.';
