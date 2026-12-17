# LOBY web (beta)

Next.js app for the LOBY beta, deployed on Vercel with `web/` as the project root.
The plan is in `../plan/platform-plan.md`; the compliance research is in `../research/07-gifting-compliance.md`.

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # fee maths
npm run lint
npm run build
```

During the beta the site is `noindex` and `public/robots.txt` blocks crawlers.

## Preview mode (no database)

With no Supabase keys set, the site runs in **preview mode**:

- the two example campaigns (clearly labelled, with invented organizations and figures) are shown;
- the pledge and application forms validate everything, then say "nothing saved" and send no email;
- platform totals and LOBY's books show honest empty states.

Example campaigns stay in preview mode even after a database is linked; real campaigns come from the database.

## Linking Supabase

1. Create a Supabase project (US East for US users).
2. Apply the schema: paste each file in `supabase/migrations/` into the SQL editor and run them in
   order (`20261214120000_loby_init.sql`, `20261214160000_hardening.sql`, `20261217090000_admin_gates.sql`,
   then `20261217120000_email_preferences.sql`), or run `supabase db push`
   with the Supabase CLI linked to the project.
3. In Vercel (Project → Settings → Environment Variables) set the variables below for Production and Preview,
   then redeploy.

| Variable | Required | What it is |
|---|---|---|
| `SUPABASE_URL` | yes | Project URL, `https://<ref>.supabase.co` |
| `SUPABASE_PUBLISHABLE_KEY` | yes | Publishable (or legacy anon) key: public reads under row-level security |
| `SUPABASE_SECRET_KEY` | yes | Secret (or legacy service-role) key: server-side writes only. Never expose it to the browser |
| `RESEND_API_KEY` | for email | Without it, emails are skipped and only the template name is logged |
| `EMAIL_FROM` | no | Default `LOBY <hello@joinloby.com>`; must be on a domain verified in Resend |
| `EMAIL_REPLY_TO` | no | Reply-to address for all emails |
| `ADMIN_EMAIL` | no | Gets an alert for every campaign application |
| `ADMIN_EMAILS` | for /admin | Comma list of reviewers who may sign in to the dashboard. Falls back to `ADMIN_EMAIL` |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | recommended | Cloudflare Turnstile widget on the forms |
| `TURNSTILE_SECRET_KEY` | recommended | Server check for Turnstile. Without it, the check is skipped |
| `PLATFORM_REGISTERED_STATES` | no | Comma list, e.g. `CA,HI`. See below |
| `NEXT_PUBLIC_SITE_URL` | no | Base URL for links in emails. Defaults to the Vercel production URL |
| `EMAIL_LINK_SECRET` | recommended | Any long random string. Signs the email preferences links. Without it, a key derived from `SUPABASE_SECRET_KEY` is used, so rotating that key breaks links in emails already sent |
| `EMAIL_POSTAL_ADDRESS` | before campaign emails | LOBY's postal address, one line, printed at the foot of every email (CAN-SPAM) |
| `CRON_SECRET` | yes, with Supabase | Any long random string. Vercel Cron sends it to the daily clean-up job; without it the job refuses to run |

The site switches out of preview mode only when the URL, publishable key and secret key are all set.

### What the schema guarantees

- Row-level security on every table. The public key can read published campaigns and their budgets,
  milestones, people, updates, spending and revisions, the public columns of their organizations, and
  LOBY's ledger. It cannot read pledges, backers, applications, email logs or organizations' private
  columns (Stripe account, contact, notes), and it cannot write anything.
- Campaign totals (`raised_cents`, `backer_count`) are kept by a trigger and count **confirmed,
  uncancelled** pledges only.
- Tested against Postgres 16 with Supabase-style roles before commit.

## Reviewer dashboard (`/admin`)

Reviewers sign in at `/admin/sign-in` with a Supabase Auth magic link, then see the three beta gates
(3,000 confirmed backers, $25,000 pledged, 3 organizations applying), the latest 50 applications and every
campaign, drafts included.

- Only addresses in `ADMIN_EMAILS` get a link; everyone else sees the same "check your email" answer, so
  the form doesn't reveal who the reviewers are. The list is checked on every request.
- The server makes each reviewer's Supabase user itself, so in Supabase (Authentication → Sign In / Providers)
  **switch off "Allow new users to sign up"**. Signed-in users have the same database rights as anonymous
  visitors; the dashboard reads with the secret key on the server, after the reviewer check.
- In Supabase (Authentication → URL Configuration) set the Site URL to the live address and add
  `https://<your domain>/admin/auth/callback` (and the Vercel preview pattern if wanted) to the redirect URLs.
- `proxy.ts` refreshes the session on `/admin` requests only. Supabase's built-in email sends the links until
  custom SMTP (Resend) is set up; it allows only a few emails an hour, which is enough for a handful of reviewers.
- In preview mode `/admin` shows clearly labelled example figures and sign-in is off.

## Email preferences (`/preferences`)

Every email to a backer ends with a link to `/preferences?token=…`, where they can stop or restart each
campaign's updates, turn LOBY's monthly ledger on or off, cancel a pledge, or unsubscribe from everything.
There is no sign-in: the token is the backer's id signed with HMAC-SHA256 (`lib/backer-link.ts`), so links
never expire and nothing is stored. Changing `EMAIL_LINK_SECRET` invalidates every link already sent.

- Emails also carry `List-Unsubscribe` and `List-Unsubscribe-Post` headers (RFC 8058), so mail apps show
  their own unsubscribe button. It POSTs to `/api/unsubscribe?token=…`; a GET there only opens the
  preferences page, so link scanners can't unsubscribe anyone.
- Who gets what is set out at the top of `20261217120000_email_preferences.sql`. In short: campaign updates
  need a confirmed pledge with `updates_opt_out_at` empty; the ledger needs `news_opt_in`; "unsubscribe from
  everything" (`backers.unsubscribed_at`) stops both and the one "gifts are open" email. Receipts and notices
  that change a pledge or gift always go. Confirming a new pledge clears `unsubscribed_at`.
- Cancelling a pledge sets `cancelled_at`, so the totals trigger takes it out of the campaign's total at once.

## Hardening

- **Rate limits.** Per visitor and form: 10 pledges per 10 minutes, 20 confirmations per 10 minutes,
  5 applications per hour, 30 email preference changes per 10 minutes (`lib/rate-window.ts`). With Supabase linked the count is shared across
  servers (`hit_rate_limit`); before that it is per server. Only a salted hash of the address is stored.
- **Security headers** in `next.config.ts`: a content security policy that allows only this site and
  Cloudflare Turnstile (plus Vercel's comment toolbar on preview deployments), HSTS, no framing,
  no sniffing, a strict referrer policy and no camera, microphone or location access.
- **Daily clean-up** (`app/api/cron/cleanup`, scheduled in `vercel.json` for 09:17 UTC): deletes pledges
  not confirmed within 30 days of the backer last submitting them, backers left with no pledges who
  never confirmed an email (with their email log), and rate-limit rows older than a day. This is the
  30-day promise in the privacy notice.
- **Server errors** are logged as one JSON line starting `[server-error]` (`instrumentation.ts`), without
  query strings, since confirmation links carry tokens. Search for it in Vercel's logs; a hosted error
  tracker can hook in at the same place.
- **Accessibility**: axe (WCAG 2.1 AA) reports no issues on any page, including form error states, and
  every control is reachable by keyboard with a visible focus ring. Labels on signal orange were 4.1:1,
  so badges are now ink text in an orange frame.

## The California and Hawaii gate

California (AB 488) and Hawaii require a charitable fundraising platform to register before it enables
solicitations for charities. Until LOBY has registered, backers who say they live in CA or HI can't pledge
to 501(c)(3) campaigns; they see an explanation instead. Once registered, add the state to
`PLATFORM_REGISTERED_STATES`. 501(c)(4) campaigns aren't gated (most c4s are outside these laws; confirm
with counsel).

## Brand

"The People's Ledger": tokens in `app/globals.css` (copied from `public/brand/tokens.css`),
fonts via `next/font/google` (Barlow Condensed, Public Sans, IBM Plex Mono), logo and mark in
`public/brand/`, site icon in `app/icon.svg`. Square corners, 1px ink rules, no shadows or
gradients. Signal orange `#E74725` is an accent only: it is 3.5:1 on paper, so never use it for
body text. The default call to action is ink with paper text.

## Layout

| Path | What |
|---|---|
| `app/` | Pages and server actions (`app/actions/`) |
| `components/` | UI, forms, Turnstile |
| `lib/data/` | Data access: examples, Supabase queries, cached reads (`'use cache'` with tags) |
| `lib/fees.ts` | The 5/3/1% marginal fee and card-fee estimate (tested in `tests/`) |
| `lib/email.ts`, `lib/emails.ts` | Resend sender and branded templates |
| `supabase/migrations/` | Schema |
