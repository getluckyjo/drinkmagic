# LOBY beta: build plan for this week (US first)

> Superseded in part by `platform-plan.md` (journeys, gifting, communication and the PR list).

Week of Monday 14 – Sunday 20 December 2026. LOBY launches in the **United States**, run by Johannes's US LLC through its own Stripe account. It builds on `research/05-summary.md` and `research/06-loby-pricing.md`. The European research still applies to Stef's MAGIC art edition, but not to the platform.

## What the beta is, and what it proves

**A live LOBY site where Americans back advocacy campaigns with non-binding pledges.** No money changes hands this week. Real gifts switch on at the January launch once Stripe approves and recipients have signed up.

| Gate (before real payments are worth it) | Target |
|---|---|
| Confirmed email backers | 3,000 |
| Pledged (non-binding) | $25,000 |
| Organizations asking to run a campaign | 3 or more |

**Why pledges this week:** Stripe has to approve the platform, and each recipient has to agree and finish signing up. Neither fits in five days. So the payments are built in test mode, switched off, and each pledger later gets one email: "Your campaign is live. Turn your pledge into a gift."

**Why January works:** most state legislatures start their sessions in January. "The session has started. Fund the people's lobbyist." is a natural launch moment.

## What the US focus changes

### 1. Which campaigns LOBY hosts in version 1

US election law decides this.

| Allowed in v1 | Not in v1 | Why not |
|---|---|---|
| Legislative and issue advocacy by registered 501(c)(3) and 501(c)(4) organizations, including the lobbyists they hire | Candidates and PACs | Federal election rules; that is ActBlue and WinRed's territory |
| Legal funds run by a registered organization | **Ballot measures** | State campaign-finance reporting (donor name, address, employer). Foreign money is banned in 25 states, so it would need a citizenship check (01) |
| Research and public-awareness work | Personal causes | That is GoFundMe's territory |

Ballot measures can be version 2, with a donor citizenship attestation and state reporting. That matters for psychedelics, where Oregon and Colorado both changed through ballot measures.

**Publish a content policy before launch.**
- Any lawful cause and both sides welcome.
- Every campaign needs a registered organization behind it, a budget and milestones.
- No candidates, no hate or harassment.

US politics is polarized, and Crowdpac collapsed after it started choosing sides (02). Clear rules applied evenly are what make "politically independent" believable.

### 2. Price: Americans compare you with ActBlue

US card fees are higher than in Europe, about 2.9% + 30¢ (Stripe offers 501(c)(3)s a nonprofit discount; check the rate). On a $50 gift:

| Option | Reaches the campaign |
|---|---|
| ActBlue: 3.95% processing, no platform fee ([ActBlue](https://www.actblue.com/pricing/)) | $48.03 (96%) |
| LOBY at 3% plus card fees | $46.75 (93.5%) |
| LOBY at 5% plus card fees | $45.75 (91.5%) |

- 5% is still within the moral range in `06-loby-pricing.md`, but in the US it makes LOBY the visibly more expensive option.
- **Decided (14 Dec 2026): stay at 5%**, falling to 3% from $50k and 1% above $250k. Justify the gap to ActBlue with what LOBY adds: vetting, public milestone reports and a public ledger. (Corrected 14 Dec: gifts go straight to the nonprofit, so LOBY can't hold money back for milestones. See `platform-plan.md` §5.)
- Say it plainly on every campaign page: "Of your $50, $45.75 reaches the campaign."


### 3. Payments: frame LOBY as software for nonprofits, not "crowdfunding"

- Stripe lists "crowdfunding services" among the financial-services businesses it often cannot support ([Stripe FAQ](https://support.stripe.com/express/questions/prohibited-and-restricted-businesses-list-faqs)). Nonprofit donation tools built on Stripe Connect, where **each nonprofit is the merchant** and the platform takes a fee, are a normal setup.
- **Set LOBY up that way:**
  - recipients get connected accounts;
  - gifts are charged on *their* account;
  - LOBY's fee is taken at payment time;
  - LOBY never holds the money.
- **Open a separate Stripe account for LOBY under the LLC,** not the one the LLC already trades on, so a review or freeze can't touch your existing business.
- **Describe it to Stripe exactly:** "Donation software for registered US nonprofits running lawful advocacy campaigns. No rewards, no products, gifts charged directly to each nonprofit's connected account."
- **Fallback if Stripe says no:** link each campaign to the recipient's own donation page for launch, and track pledges only.

### 4. Compliance for a US platform

| Item | When | Notes |
|---|---|---|
| California charitable fundraising platform registration (Form PL-1) | Before real gifts to charities from Californians | ([CA AG](https://oag.ca.gov/charities/pl)) Or block California donors to charity campaigns until registered |
| Other states' charitable-solicitation rules | Before real gifts | Ask a US nonprofit lawyer which states apply to a fee-taking platform |
| Tax receipts | At real gifts | 501(c)(3) gifts are deductible and the charity issues the receipt. LOBY can send it automatically. 501(c)(4) gifts are not deductible: say so on the page |
| Privacy | This week | US state privacy laws are unlikely to apply at beta size, but a pledge still reveals a political view. Keep the explicit-consent checkbox and never sell or share data. Store data in the US. An EU representative is only needed if you target EU users |
| Imprint and terms | This week | The LLC's legal name, registered address and contact email |
| LLC tax | Before fees flow | Platform fees become LLC income. Ask your accountant about the filings that apply |
| **Founder agreement with Stef** | Before money flows | One page: who owns LOBY and MAGIC, how founder pay is set, what happens if someone steps back |

**MAGIC's art edition in the US:** selling cans or prints with a donation promise makes the seller a "commercial co-venturer". Some states require registration, and Massachusetts a $25k bond (03). Keep art sales outside the US, or out of LOBY, until that's handled. On LOBY, MAGIC is a pledge and gift campaign only.

## In the beta
- **Home page:** "LOBY. Lobbying for the people." with live totals of confirmed backers and dollars pledged.
- **Campaign pages:** the goal, a public budget, milestones, the recipient and whether it has confirmed (with its 501(c) type), and a progress bar counting confirmed pledges only.
- **Pledge flow:** amount, email, state and an explicit-consent checkbox, then a confirmation email. One pledge per email per campaign.
- **"Start a campaign" form** for organizations, asking for EIN, 501(c) type, cause, budget and contact.
- **How it works, fees and content policy.**
- **Public ledger:** LOBY's own costs and founder pay, starting at $0.
- **Privacy, terms and imprint.**
- **Built but switched off:** Stripe Connect onboarding and checkout in test mode.

## Not in the beta
Live payments; candidates, PACs and ballot measures; anything selling a psilocybin product; user accounts, comments, campaign self-service and an admin interface (week one uses Supabase's table editor).

## Stack

You already have all of these.

| Piece | Choice | Notes |
|---|---|---|
| Domain | **joinloby.com** as the main address ($11.90 a year), with **loby.community** redirecting ($14.99 the first year, **renews at $50.10**) | Americans trust .com. loby.org and loby.app are taken. Skip loby.vote: v1 avoids elections |
| Site | Next.js on **Vercel**, team "johannes-7130's projects", from `getluckyjo/drinkmagic` | |
| Database | A new **Supabase** project `loby-beta` in **US East** | Your organization's other projects are in Ireland; this one serves US users |
| Payments | A separate **Stripe** account under the LLC, with Connect | Test mode this week |
| Email | **Resend** from joinloby.com | Double opt-in and notifications |
| Spam protection | Cloudflare Turnstile | Stops fake pledges inflating the totals |
| Analytics | Vercel Web Analytics (no cookies) | |
| Look | "The People's Ledger" brand (14 Dec): ink #20211D, paper #F5F0E5, signal orange #E74725; Barlow Condensed, Public Sans, IBM Plex Mono | |

**Data model** (Postgres, with row-level security everywhere):
- `campaigns`, `budget_lines`, `milestones`, `organizations` (EIN, 501(c) type, confirmed yes/no): publicly readable.
- `pledges`: email, amount, state, consent time, confirmation time. **Never publicly readable.** Only totals per campaign are public.
- `applications`: organizations proposing campaigns. Private.
- `ledger_entries`: LOBY's own costs. Public.

## Day by day

| Day | Claude (build) | Johannes | Stef |
|---|---|---|---|
| **Mon 14** | Set up the Next.js app; design tokens; draft outreach emails and the content policy | Approve the domains and the new Supabase and Vercel projects | **Take down the MAGIC cart, the psilocybin claims and the museum claims** (LOBY will link to MAGIC) |
| **Tue 15** | Database schema, security rules and test data; home page; how-it-works and fees pages | **Open the separate LOBY Stripe account and turn on Connect.** Outreach to 3–5 possible US MAGIC recipients (e.g. Psychedelic Medicine Coalition, MAPS, Healing Advocacy Fund, a veterans' psychedelic-therapy group) and 3–5 organizations with **unrelated, cross-party causes** | *Starry Dawn* artwork; MAGIC copy for a US audience (`04-positioning.md` §6) |
| **Wed 16** | Campaign page; pledge flow with confirmation email and Turnstile; verify the email domain | Follow-ups; founder bios; draft the founder agreement with Stef | Review the campaign page |
| **Thu 17** | Start-a-campaign form; ledger; content policy, privacy, terms and imprint; **Stripe Connect and checkout in test mode, switched off**; security checks | Book an hour with a **US nonprofit and campaign-finance lawyer**: platform registration states, the (c)(3)/(c)(4) rules, and the pledge and consent wording | Final art and copy |
| **Fri 18** | Load content; test mobile, accessibility and email delivery; staging link | **Soft launch** to 30–50 people (US contacts first) | Share with your network |
| **Sat–Sun** | Fix feedback; dashboard for the three gates | Set the January launch date | |

## Which campaigns go live

- **MAGIC · *Starry Dawn*:** pledges for safe, legal, supervised access to psilocybin therapy.
  - The US hook is timely: the first psilocybin therapy (COMP360) is waiting for an FDA decision, and New Mexico's medical programme is opening (01, 03).
  - Veterans' access is the cross-party frame.
  - Recipients show as "being confirmed" until they consent in writing.
- **Campaigns 2 and 3:** unrelated causes that people from both parties back. Examples to recruit organizations for: a ban on members of Congress trading stocks, right to repair, local housing reform. Don't invent campaigns or name organizations without consent. If none are ready, show an open call and label the site beta.

## Costs

List prices; check them when buying.
- **Domains:** about $27 for the first year.
- **Supabase:** about $10 a month.
- **Vercel:** $0, or Pro at $20 a month if your plan doesn't allow commercial use.
- **Resend:** free at beta volume.
- **Turnstile and analytics:** free.
- **US lawyer:** one hour, roughly $300–600 (estimate).
- **California registration fee:** at real launch.

**Total: about $30 now, then $10–50 a month, plus the lawyer.**

## After the beta
1. **January launch:** once Stripe approves and at least one recipient has agreed and finished onboarding, switch payments on. Email confirmed pledgers to convert.
2. Before real gifts: the California step, the lawyer's state list, the founder agreement, and tax-receipt emails.
3. **Version 2:** ballot-measure campaigns, with citizenship attestation and state reporting; monthly giving (LobbyThis's model); campaign self-service.

## Risks
- **LobbyThis is a US, progressive-only lookalike** (02). LOBY's edge is being for both sides, vetted, reporting publicly at every milestone and transparent. Say that clearly.
- **Stripe could refuse.** Hence the separate account, the "software for nonprofits" framing, and the link-out fallback.
- **MAGIC could define LOBY.** Launch publicly only with at least one unrelated campaign, or an open call.
- **Fake pledges.** Turnstile, double opt-in, and confirmed pledges only.
- **Pledges are not money.** Treat them as a demand signal.
