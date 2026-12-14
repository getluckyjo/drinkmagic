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
2. Apply the schema: paste `supabase/migrations/20261214120000_loby_init.sql` into the SQL editor and run it,
   or run `supabase db push` with the Supabase CLI linked to the project.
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
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | recommended | Cloudflare Turnstile widget on the forms |
| `TURNSTILE_SECRET_KEY` | recommended | Server check for Turnstile. Without it, the check is skipped |
| `PLATFORM_REGISTERED_STATES` | no | Comma list, e.g. `CA,HI`. See below |
| `NEXT_PUBLIC_SITE_URL` | no | Base URL for links in emails. Defaults to the Vercel production URL |

The site switches out of preview mode only when the URL, publishable key and secret key are all set.

### What the schema guarantees

- Row-level security on every table. The public key can read published campaigns and their budgets,
  milestones, people, updates, spending and revisions, the public columns of their organizations, and
  LOBY's ledger. It cannot read pledges, backers, applications, email logs or organizations' private
  columns (Stripe account, contact, notes), and it cannot write anything.
- Campaign totals (`raised_cents`, `backer_count`) are kept by a trigger and count **confirmed,
  uncancelled** pledges only.
- Tested against Postgres 16 with Supabase-style roles before commit.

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
