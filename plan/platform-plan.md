# LOBY platform plan: journeys, campaign structure, gifting, backer communication and PRs

14 December 2026. This builds on `beta-week-plan.md` (scope and week plan), `research/06-loby-pricing.md` (fees) and `research/07-gifting-compliance.md` (Stripe, IRS, California). Where this plan and the beta-week plan disagree, this one is newer.

## Where things stand

The beta site is built and runs **without a database** (preview mode): https://loby-beta.vercel.app

| Built | State |
|---|---|
| Home, campaigns list, campaign page, how it works, the ledger, campaign rules, about, privacy and terms (drafts), 404 | Done |
| Two example campaigns, clearly labelled, at two stages of a campaign's life (open for pledges; reporting) | Done |
| Pledge flow: amount, email, state, consent, optional data sharing with the nonprofit, optional ledger news, Turnstile, double opt-in email, confirm page | Done; saves nothing until Supabase is linked |
| Campaign application form for nonprofits | Done; saves nothing until Supabase is linked |
| California/Hawaii gate on 501(c)(3) pledges until LOBY registers | Done |
| Fee maths (5/3/1% marginal) with tests | Done |
| Database schema with row-level security, totals trigger, tested on Postgres 16 | Done; not yet applied to a Supabase project |
| Branded emails (pledge confirm, already confirmed, confirmed, application received, admin alert) | Done; send once a Resend key and domain exist |

**To go live with real pledges:** link a Supabase project, a Resend key on a verified domain, and Turnstile keys (see `web/README.md`). The domain is on hold until you sign it off.

## Decisions this plan needs from you

| # | Decision | Recommendation |
|---|---|---|
| D1 | Funding model at launch | **Keep what you raise**, gifts charged straight to the nonprofit. All-or-nothing later (section 5.11) |
| D2 | What happens above goal + stretch | **Close to new gifts** at goal + stretch ("Fully funded") |
| D3 | When to register in California | **File PL-1 in the first days of January 2027**, before launch. Registering in December costs $625 twice (PL-2 renewal due 15 Jan). Until then, keep the CA/HI gate on c3 pledges |
| D4 | Conversion emails | **One email per pledge**, as promised on the pledge form, plus one reminder only if the backer opted in to campaign updates |
| D5 | LOBY's fee on lost disputes | **Refund it**, same as refunds. It is small and matches "fee only on money that reaches a campaign" |
| D6 | Who moderates organiser updates | **LOBY checks an organisation's first two updates**, then they send after a one-hour hold that LOBY can stop |
| D7 | Postal address in emails | CAN-SPAM requires one in any email that counts as commercial, and it is good practice in all of them. Use the LLC's registered address or a mailbox service |

## 1. The people

| Who | What they want | What they fear |
|---|---|---|
| **Backer** | Put a small amount behind a change they care about, and see it used | Money wasted, spam, their political views exposed |
| **Organiser** (campaign lead at the nonprofit) | Fund specific advocacy work and keep supporters close | Admin load, public criticism, rules that slow them down |
| **Authorised officer** (nonprofit's director or treasurer) | Protect the organisation's status and money | Breaking lobbying limits, donor-data risk, a platform speaking for them |
| **LOBY reviewer** (you and Stef at first) | Only trustworthy campaigns, from both sides, that keep their promises | Fraud, a partisan reputation, legal exposure |
| **Skeptic** (journalist, opponent, cautious donor) | Check the claims | A black box |

## 2. Backer journeys

### 2.1 Beta: pledge (now to launch)

1. **Arrives** on a campaign page from a link someone shared. Sees the change, the budget line by line, milestones, the people, and the nonprofit's legal name, EIN and tax status.
2. **Pledges**: picks an amount ($5 to $10,000), gives email and state, ticks the consent box. Optional: share name and email with the nonprofit; get LOBY's monthly ledger. Sees who the money would go to, whether it is deductible, what LOBY's fee would be in dollars, and when a pledge lapses.
   - Lives in CA or HI and the campaign is a 501(c)(3): told LOBY can't take pledges from their state yet, and to come back in January.
3. **Confirms by email**: the link is valid for 7 days. Only then does the pledge count. The page and email say what happens next.
   - Pledges again with the same email: gets an "already confirmed" email; nothing double-counts. The form shows the same message whatever happened, so nobody can use it to find out who pledged.
4. **Waits.** No further email until gifts open, except LOBY's monthly ledger if they asked for it.

### 2.2 Launch: pledge becomes a gift

1. The campaign's nonprofit finishes Stripe onboarding and signs the agreement. LOBY re-checks its IRS and state standing.
2. **One email**: "Gifts are open for [campaign]. You pledged $50. Turn it into a gift, or don't." A personal link opens the gift form with the amount filled in. It says plainly: a gift made in 2027 is a 2027 deduction (c3) or not deductible (c4).
3. **Gives** through Stripe Checkout on the nonprofit's own account (section 5.3). Sees the same disclosures as at pledge time.
4. **Receipt** arrives within minutes, in the nonprofit's name.
5. Pledges not converted within 30 days **lapse**. The campaign page then shows dollars given, not pledged.

### 2.3 After giving

- Gets the campaign's updates: monthly news, each milestone report, any budget change, the final report (section 6).
- Can see everything they've backed, with receipts, at **My support** (a magic-link page, no password).
- Can change email preferences or unsubscribe from any email in one click.
- Can ask for a refund within 30 days (section 5.8), and ask LOBY to export or delete their data.
- If the campaign is paused or cancelled, gets one email saying why and what happens to the money.

## 3. Organisation journey

| Step | What happens | Who | Time |
|---|---|---|---|
| 1. Apply | The form on `/start`: organisation, contact, the change, budget estimate, timeline, four attestations | Organiser | 10 minutes |
| 2. Checks | Vetting checklist (section 4.3) | LOBY | Within 5 working days |
| 3. Call | 30 minutes: is the change specific and checkable, is the work lawful, does the budget fit the lobbying limits | Both | |
| 4. Build | LOBY drafts the page with them: the change, why now, budget lines (core and stretch), milestones, people. The organiser approves every word | Both, in the organiser workspace | 1–2 weeks |
| 5. Agree | The nonprofit's authorised officer signs the LOBY agreement electronically (section 4.4) | Officer | |
| 6. Stripe | The nonprofit connects or creates its Stripe account through LOBY | Officer | 1–3 days for Stripe review |
| 7. Review | LOBY reviews the final page and re-checks standing, then publishes | LOBY | |
| 8. Run | Posts updates at least monthly; reports each milestone within 14 days of its due date; logs spending against budget lines with receipts | Organiser | Weeks to months |
| 9. Close | When the money window ends: confirms the plan for what was raised (re-scoped if under goal) within 14 days | Organiser, approved by LOBY | |
| 10. Final report | Within 60 days of the last milestone: spending by line against the plan; LOBY samples receipts | Organiser, checked by LOBY | |

Throughout, the organiser can see: totals, number of backers, the names and emails of backers who agreed to share them, and the email history. They can't see anyone else's details.

## 4. Campaign structure

### 4.1 What a campaign is made of

| Part | Public | Notes |
|---|---|---|
| **Organisation** | Legal and display name, EIN, 501(c) type, state, website, date LOBY last checked IRS records | Private: 501(h) election, Stripe account, contact, notes |
| **Campaign** | Title, the ask, summary, the change, why now, level (federal, state, local), jurisdiction, issues, status, dates, totals | Totals are kept by the database, never typed in |
| **Budget lines** | Title, description, category (research, legal, lobbying, organizing, public awareness, operations), amount, **core or stretch** | The goal is the sum of core lines; stretch lines are funded only after the goal |
| **Milestones** | What will be delivered, by when, status (planned, in progress, done, missed, changed), the report | Deliverables, never outcomes: "100 office meetings, logged", not "the bill passes" |
| **People** | Name, role, short bio, whether a registered lobbyist | Lobbyists must be registered where the law requires |
| **Updates** | News, milestone report, budget change, final report | Each is emailed to backers who want updates |
| **Spending** | Date, budget line, description, amount, evidence link | Running total against the budget, shown on the page |
| **Revisions** | Every change to a published budget or milestone: old value, new value, reason, approved by | The public history; nothing is silently edited |

### 4.2 Life cycle

```
draft ──▶ in_review ──▶ live ──▶ funded ──▶ closed ──▶ reporting ──▶ completed
  ▲           │           │         │          │           │
  └───────────┘           └────┬────┴──────────┴───────────┘
   (sent back with notes)      ▼
                        paused ◀──▶ (back to where it was)
                           │
                           ▼
                       cancelled
```

| Status | Meaning | Money | Who moves it |
|---|---|---|---|
| draft | Being written | No | Organiser and LOBY |
| in_review | Submitted; locked while LOBY checks | No | Organiser submits; LOBY publishes or sends back |
| live | Public and taking pledges (beta) or gifts | Yes | LOBY publishes |
| funded | Core goal met; still open for stretch lines | Yes, up to goal + stretch | Automatic |
| closed | Money window ended (end date, or goal + stretch reached). Within 14 days, the organiser confirms the spending plan | No | Automatic |
| reporting | Work under way; milestone reports due | No | LOBY, once the plan is confirmed |
| completed | Final report published and checked | No | LOBY |
| paused | New money stopped; the page says why (silence, standing issue, rule breach) | No | LOBY; reversible |
| cancelled | Ended early; the page says why and what happened to the money | No | LOBY, or the organiser with LOBY |

**Editing rules.** In draft, anything. Once live: updates and spending are free to post; changing a budget line or milestone needs a revision approved by LOBY and published as a "budget change" update with old and new figures. The title, the change and the nonprofit can't change; that would be a new campaign.

### 4.3 Vetting checklist

Done at application, re-checked nightly while live, and again before launch and before conversion.

- [ ] EIN matches the IRS Business Master File; subsection 03 (c3) or 04 (c4).
- [ ] For c3s: listed in IRS Pub 78.
- [ ] Not on the IRS auto-revocation list, California FTB revoked list, or California AG "may not operate or solicit" list.
- [ ] Registered for charitable solicitation in its home state, and in the states it targets where the law requires (the organisation's duty; LOBY asks).
- [ ] For c3s: 501(h) election made or not; the campaign budget split into direct lobbying, grassroots lobbying and other; grassroots at most 25% of its lobbying limit; total lobbying within the limit for its size.
- [ ] No candidates, parties, PACs or ballot measures; no hate or harassment.
- [ ] The change is specific and checkable; milestones are deliverables.
- [ ] People named are real and agreed to be named; lobbyists registered.
- [ ] Authorised officer identified; agreement signed.
- [ ] Stripe account owned by the nonprofit, verified, with charges enabled.
- [ ] Cross-party balance across LOBY's open campaigns (not a test for one campaign; a check for the platform).

### 4.4 The LOBY agreement (one for every nonprofit)

Covers what California's reg 318 requires, used for every state:

- LOBY's fees (5/3/1%) and that gifts land in the nonprofit's account at the moment of the charge.
- The nonprofit approves everything said about it on LOBY.
- Donor data: shared only for backers who opt in; how the nonprofit may use it.
- LOBY may send receipts in the nonprofit's name.
- The campaign rules: updates, milestone reports, budget-change approval, final report, receipts sampling.
- Refunds: the nonprofit honours refund requests within 30 days of a gift, and if the campaign is cancelled before its work starts.
- Pausing and cancellation: when LOBY can pause, and what the nonprofit must tell backers.
- Lobbying limits are the nonprofit's responsibility; it confirms its budget is within them.

## 5. Gifting procedure

### 5.1 Principles

- **LOBY never holds donor money.** Every gift is charged on the nonprofit's own Stripe account (a "direct charge"). LOBY's fee is taken at the same moment as an application fee.
- **The nonprofit is the merchant and the recipient.** Its name is on the card statement and the receipt.
- **Everything is shown before paying**: who gets the gift, deductibility, LOBY's fee in dollars, card processing at cost, and when a gift might not arrive.
- **Keep what you raise** (decision D1). Milestones are public reporting commitments, not payment triggers. LOBY enforces them by flagging and pausing, and backers can see every report. *(Earlier plans said "milestone payouts"; that would need LOBY to hold money, which it won't. See 5.11 for how milestone-linked giving could work later without holding money.)*

### 5.2 Setting up a nonprofit

1. LOBY creates a connected account with **controller properties**: full Stripe Dashboard, Stripe fees paid by the account, Stripe responsible for losses. (Stripe now calls Standard, Express and Custom "legacy".) Or the nonprofit connects an existing Stripe account.
2. The nonprofit completes Stripe's onboarding (identity, bank account).
3. LOBY stores only the account ID, and checks `charges_enabled` before publishing.
4. If eligible, the nonprofit applies to Stripe for nonprofit pricing itself. (It requires 80% of volume from tax-deductible gifts, so c4s almost certainly don't qualify. Whether accounts created through a platform qualify is unconfirmed: ask Stripe.)

**Before any of this: Stripe's written approval of LOBY as a crowdfunding platform.** Without it, connected accounts can be restricted for "crowdfunding without approval". Tell Stripe about the pledge beta when applying.

### 5.3 A gift, step by step

1. Backer picks an amount on the campaign page ($5 to $10,000) and ticks any opt-ins (share details with the nonprofit; campaign updates).
2. LOBY's server checks: campaign is live or funded and not over goal + stretch; nonprofit in good standing (from the nightly check); state gate.
3. LOBY computes its fee from the campaign's total **before** this gift: 5% up to $50k, 3% to $250k, 1% above, banded like tax brackets.
4. LOBY creates a Stripe Checkout Session **on the nonprofit's account** with `application_fee_amount`, the backer's email, and metadata (campaign, pledge if any). Stripe takes card processing from the nonprofit's side.
5. Backer pays on Stripe's page, which shows the nonprofit's name.
6. Stripe sends `checkout.session.completed` to LOBY's Connect webhook. LOBY records the gift (idempotently, keyed on the payment ID), updates the totals and LOBY's own ledger of fees.
7. LOBY emails the receipt in the nonprofit's name (5.6).
8. Nightly, LOBY reconciles its records with each connected account's charges and application fees.

**Fee bands and simultaneous gifts.** Two gifts made at the same moment near $50k could both be charged 5% when part should be 3%. The monthly reconciliation finds any overcharge and refunds the difference to the nonprofit through Stripe's application-fee refunds. Overcharges are always corrected in the campaign's favour.

### 5.4 What the nonprofit receives

On a $50 gift to a campaign under $50k: LOBY $2.50; Stripe about $1.75 (2.9% + 30¢); **$45.75 to the campaign**, immediately, in the nonprofit's Stripe balance, paid out on its own schedule.

### 5.5 Pledge conversion at launch

- Runs per campaign, when its nonprofit is ready, not on one day for all.
- One email per confirmed pledge (decision D4), with a personal link valid for 30 days that pre-fills the amount.
- The backer can change the amount or decline. Nothing is charged without a fresh Checkout.
- After 30 days, unconverted pledges lapse. The campaign page switches from "pledged" to "given".
- Expect many pledges not to convert: a fresh Checkout is a second decision. Plan the January gates on gifts, not on pledges.

### 5.6 Receipts

Sent by email for every gift (not only $250+), within minutes, and never later than 5 business days (California reg 319):

- the nonprofit's legal name and EIN, as the sender ("on behalf of", under the agreement);
- amount and date of the charge (the tax year is the year of the charge, not of the pledge);
- "No goods or services were provided in exchange for this gift";
- for c3s: "keep this receipt for your tax records"; for c4s: "Contributions to [name] are not deductible as charitable contributions for federal income tax purposes";
- a receipt number, the campaign, and LOBY's fee and card processing shown for transparency.

### 5.7 Disclosures at the moment of giving (California reg 317; also good practice everywhere)

Next to the pay button: who the gift is made to (legal name, EIN), that the gift goes straight to the nonprofit, LOBY's fee in dollars, the deductibility line (c4s: the IRC 6113 sentence, in body-size type, as its own paragraph), the cases where a gift could fail to reach the nonprofit (it loses standing, or the campaign is cancelled), and the option to share details with the nonprofit.

### 5.8 Refunds and disputes

- **Backer asks for a refund within 30 days**: through My support or by replying to the receipt. LOBY asks the nonprofit, then refunds through Stripe with `refund_application_fee=true`, so LOBY's fee goes back too. Partial refunds return a proportional fee.
- **Campaign cancelled before its work starts**: backers are offered a refund; same mechanics.
- **Disputes (chargebacks)**: Stripe's dispute fee falls on the nonprofit's account. If the dispute is lost, LOBY refunds its own fee by hand (decision D5); Stripe never returns it automatically.
- Every refund shows in the campaign's totals and LOBY's ledger.

### 5.9 Under and over the goal

- **Under goal at close**: the nonprofit spends on core lines in an order it proposes, publishes the revised plan as a budget-change update, and LOBY approves it. If the money can't do anything useful, the campaign is cancelled and backers are offered refunds.
- **Goal met**: the page says "Funded"; gifts continue toward stretch lines.
- **Goal + stretch met**: the campaign closes to new gifts (decision D2).

### 5.10 When something goes wrong

| Event | What LOBY does |
|---|---|
| Nonprofit loses IRS or state standing | Pause new money at once; tell backers within 30 days; for pending conversions, offer another campaign or nothing |
| 45 days without an update | Public flag on the page and pause new money; email backers once |
| Milestone report 14 days late | Public flag; reminder to the organiser |
| Spending doesn't match the budget | Ask for evidence; flag publicly if not resolved in 14 days |
| Rule breach (partisan activity, misleading claims) | Pause, investigate, cancel if confirmed; tell backers why |

LOBY can't take back money a nonprofit has received. Its tools are transparency, pausing, refusing future campaigns, and the refund clause in the agreement.

### 5.11 Later: other ways to give

| Model | How, without LOBY holding money | Trade-offs |
|---|---|---|
| **All-or-nothing** | Save the card on the nonprofit's account with Checkout in setup mode; charge everyone only if the goal is met | Card holds don't last a campaign; off-session charges can fail and need the backer back; consent must state timing and amount |
| **Milestone tranches** | Backer pledges a total; each tranche is charged when LOBY confirms the previous milestone's report | Same off-session risks, multiplied; strongest accountability story |
| **Monthly giving** | Stripe subscription on the nonprofit's account, cancellable from My support | Steady funding for long campaigns; needs dunning emails |
| **Ballot measures** | Separate flow with citizenship attestation, employer and occupation, and state reporting | Needs a campaign-finance lawyer; v2 at the earliest |

## 6. Ongoing communication with backers

### 6.1 Principles

- **Updates, not appeals.** Backers hear about the work: what was done, what was spent, what changed. A campaign may add one plain link to give, never a pitch.
- **Few emails, all expected.** Each email maps to something the backer chose.
- **The nonprofit's voice, LOBY's rails.** Updates come from the organiser by name, "via LOBY", with replies going to the organiser.
- **Privacy by default.** Backers' names and emails go to the nonprofit only if they opted in. Nobody's support is ever public.

### 6.2 What backers get

| Email | Trigger | From | Opt out? |
|---|---|---|---|
| Confirm your pledge | Pledge made | LOBY | No (asked for) |
| Pledge confirmed | Link clicked | LOBY | No |
| Gifts are open | Campaign starts gifts | LOBY | Only by unsubscribing from everything (sent once) |
| Receipt | Gift succeeded | Nonprofit via LOBY | No (legal) |
| Refund confirmed | Refund processed | LOBY | No |
| Paused / cancelled / standing lost | LOBY action | LOBY | No (service notice) |
| Monthly update | Organiser posts | Organiser via LOBY | Per campaign |
| Milestone report | Organiser reports | Organiser via LOBY | Per campaign |
| Budget change | LOBY approves a revision | Organiser via LOBY | Per campaign |
| Final report | Organiser publishes | Organiser via LOBY | Per campaign |
| LOBY's ledger | Monthly | LOBY | Opt-in only |
| New campaigns | Not in v1 | | Opt-in only, later |

### 6.3 Limits and checks

- At most **one campaign email a week per campaign**, except milestone and final reports.
- At most **three emails a week from LOBY in total** to any backer; extra updates wait or go into a digest.
- An organisation's **first two updates are checked by LOBY** before they send (decision D6). After that, each update waits one hour, during which LOBY can stop it.
- Updates with a donation pitch, partisan content, or claims about outcomes that can't be backed up are sent back.

### 6.4 Silence monitor (daily job)

| Days since the last update | Action |
|---|---|
| 25 | Reminder to the organiser |
| 35 | Second reminder, copied to the authorised officer |
| 45 | Public "quiet" flag on the page; new money paused; one email to backers |
| Milestone due + 14 days, no report | Public "late" flag on the milestone; reminder |

### 6.5 Mechanics

- Every campaign email carries a one-click unsubscribe (`List-Unsubscribe` with one-click POST), a link to email preferences, and the LLC's postal address (decision D7).
- Preferences by token link, no login: per-campaign updates on or off, ledger on or off, cancel a pledge, unsubscribe from everything except receipts and service notices. **Built** (`/preferences`, `/api/unsubscribe`): the link is the backer's id signed with HMAC, and the choices are `pledges.updates_opt_out_at`, `backers.news_opt_in` and `backers.unsubscribed_at`. The postal address prints once `EMAIL_POSTAL_ADDRESS` is set.
- SPF, DKIM and DMARC on the sending domain. Campaign updates go from a subdomain (e.g. `updates.joinloby.com`) so their reputation is separate from receipts.
- Every send is logged (who, what template, when) for caps and proof.

## 7. Compliance timeline

| When | What | Who |
|---|---|---|
| This week | Book the US nonprofit lawyer (questions below) | Johannes |
| This week | Open the separate LOBY Stripe account; apply for crowdfunding-platform approval, mentioning the pledge beta | Johannes |
| Before the beta reaches Californians | Either keep the CA/HI gate on c3 pledges (built), or register now and pay twice | Decided by D3 |
| 1–5 January 2027 | File California PL-1 ($625); register in Hawaii; set `PLATFORM_REGISTERED_STATES=CA,HI` | Johannes |
| Before the first gift | Stripe approval in writing; agreement signed by each nonprofit; privacy and terms final; LLC tax set-up with your accountant | Johannes |
| Ongoing | Receipts within 5 business days; donor delivery status within 15 business days; charity removal requests within 3 business days | LOBY (automated) |
| 15 January each year | California PL-2 renewal ($625) | Johannes |
| 15 July each year | California PL-4 annual report | Johannes (data from LOBY) |

**Questions for the lawyer:**
1. Is a non-binding pledge page for a named charity a "solicitation" under California's AB 488? (The research thinks probably yes.)
2. Which other states treat a fee-taking platform as a professional fundraiser (New York in particular)?
3. Do 501(c)(4) campaigns fall outside California's and Hawaii's platform laws?
4. Is the receipt wording right for both c3s and c4s, sent by LOBY on the nonprofit's behalf?
5. Anything in the pledge consent wording, privacy draft or terms draft to change?
6. Does LOBY need anything for the 501(h) check beyond asking and recording the answer?

## 8. Systems

| Piece | Role |
|---|---|
| Next.js on Vercel | Site, server actions, webhooks, scheduled jobs (Vercel Cron) |
| Supabase Postgres | All data, row-level security, totals by trigger |
| Supabase Auth (magic links) | Organisers, LOBY reviewers, and backers' My support page. No passwords |
| Stripe Connect | Connected accounts per nonprofit, Checkout, application fees, webhooks |
| Resend | All email, with logging |
| Cloudflare Turnstile | Bot checks on every public form |
| IRS bulk files | Nightly status checks (BMF, Pub 78, auto-revocation) plus California FTB and AG lists |

**Tables to add** for launch: `gifts` (one per charge, with Stripe IDs, fee, status, receipt number), `refunds`, `organization_members` (who can act for a nonprofit, and the authorised officer), `agreements` (signed version, signer, time), `standing_checks` (each nightly result), `audit_log` (every admin action), `revisions` already exists. Totals then count confirmed pledges in the beta and successful, unrefunded gifts after launch.

## 9. The PRs

**Branch set-up.** `main` now exists, starting from the branded beta site (c29f777), and the Phase 0 work is open as pull requests against it. Still to do in settings: make `main` the default branch in GitHub, and Vercel's production branch **only after #1 to #5 have merged**. Switch Vercel earlier and the live site goes back to the older version.

Sizes: S under a day, M one to two days, L three to five days.

### Phase 0: built, open as pull requests

Merge in this order, with **"Create a merge commit"** (not squash), and delete each branch after merging so GitHub moves the next PR onto `main`. #2 is independent and can merge at any time.

| PR | Scope | Base |
|---|---|---|
| [#1 Data layer, example campaigns and fee maths](https://github.com/getluckyjo/drinkmagic/pull/1) | Types, formatters, Supabase queries, cached reads, preview mode, fee maths and tests | `main` |
| [#2 Schema](https://github.com/getluckyjo/drinkmagic/pull/2) | Tables, row-level security, grants, totals trigger | `main` |
| [#3 Site pages](https://github.com/getluckyjo/drinkmagic/pull/3) | Header and footer, home, campaigns, campaign page, how it works, ledger, rules, about, privacy and terms drafts, 404 | #1 |
| [#4 Pledge flow](https://github.com/getluckyjo/drinkmagic/pull/4) | Form, disclosures, CA/HI gate, double opt-in, confirm page, emails, README | #3 |
| [#5 Campaign applications](https://github.com/getluckyjo/drinkmagic/pull/5) | `/start` form, validation, emails | #4 |

This plan, `research/07` and the beta-plan correction are on `claude/youthful-cray-ewe9f4` only, not in these PRs.

### Phase 1: beta go-live (this week and next)

| PR | Scope | Needs from you | Size |
|---|---|---|---|
| 6. Link Supabase | Apply the migration; env vars in Vercel; first real campaign content loaded as data | Supabase project; campaign content and nonprofit consent | S |
| 7. Email domain and preferences | Verified sending domain; `List-Unsubscribe`; preferences and unsubscribe page; cancel-a-pledge link; postal address in the footer | Domain sign-off; Resend key; postal address | M |
| 8. Admin sign-in and gates dashboard | Supabase Auth magic link for an allowlist of reviewers; private dashboard: confirmed backers, dollars pledged, applications (the three beta gates) | Reviewer emails | M |
| 9. Hardening | Rate limits per IP on forms; security headers; accessibility pass (keyboard, screen reader, contrast); error monitoring; daily job deleting unconfirmed pledges after 30 days (as the privacy draft promises) | | M |
| 10. Legal pages final | Privacy and terms after counsel; imprint with the LLC's details; remove the draft notices | Lawyer's edits; LLC details | S |

### Phase 2: January launch (gifts)

| PR | Scope | Depends on | Size |
|---|---|---|---|
| 11. Organiser accounts and agreement | Organisation members, magic-link sign-in, electronic agreement with signer, version and time stored | 8 | M |
| 12. Stripe Connect onboarding | Create connected accounts with controller properties, onboarding links, status sync, `charges_enabled` check before publish | 11, Stripe approval | M |
| 13. Gift checkout | Gift form with disclosures, fee from the running total, Checkout Session on the connected account, success page | 12 | L |
| 14. Webhooks, gifts and reconciliation | Connect webhook endpoint with signature check; `gifts` table; idempotent recording; totals from gifts; nightly reconciliation and fee-band correction | 13 | L |
| 15. Receipts | Receipt email in the nonprofit's name, numbered, c3 and c4 wording, resend from My support | 14 | M |
| 16. Pledge conversion | Per-campaign conversion run, one email, personal link, 30-day lapse, page switches from pledged to given | 13, 7 | M |
| 17. Refunds and disputes | Refund requests, `refund_application_fee=true`, dispute webhooks, manual fee refund on lost disputes, ledger entries | 14 | M |
| 18. Review console and standing checks | Applications queue, vetting checklist per campaign, publish and send-back, pause and cancel with public reasons, nightly IRS/FTB/AG checks, audit log | 8 | L |
| 19. Organiser workspace | Draft pages, post updates, milestone reports, spending with evidence uploads, budget-change requests for approval, backer list for those who opted in | 11 | L |
| 20. Backer updates engine | Queue and send campaign updates with caps, the one-hour hold, first-two-updates review, digests, silence monitor and public flags | 19, 7 | L |
| 21. My support | Backer magic-link page: pledges, gifts, receipts, preferences, refund request, data export and delete | 15, 7 | M |
| 22. LOBY's ledger | Admin entry for LOBY's costs and founder pay; fees recorded automatically; monthly ledger email | 14, 8 | S |
| 23. Compliance reporting | PL-4 data per charity; accounting to charities (reg 321); donor delivery status (reg 322); charity removal requests | 14 | M |

**Critical path to the first gift:** 6 → 8 → 11 → 12 → 13 → 14 → 15, plus Stripe approval, the California registration and one signed nonprofit. About three weeks of build once Stripe approves. PRs 16 to 23 can follow in the first weeks after launch, but 16 (conversion), 17 (refunds) and 18 (standing checks) should land before any campaign is promoted widely.

### Phase 3: after launch

| PR | Scope | Size |
|---|---|---|
| 24. All-or-nothing campaigns | Setup-mode Checkout on the nonprofit's account, consent record, charge-on-success job, failed-charge emails | L |
| 25. Monthly giving | Subscriptions on the nonprofit's account, cancel from My support, failed-payment emails | M |
| 26. Milestone tranches | Tranche schedule, charge on approved milestone report | L |
| 27. Open data | Public CSV and JSON of each campaign's budget, spending and revisions | S |
| 28. Ballot measures | Separate flow with attestation and state reporting; only after counsel | L |
