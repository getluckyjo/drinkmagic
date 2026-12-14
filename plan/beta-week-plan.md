# LOBY beta: build plan for this week

Week of Monday 14 – Sunday 20 December 2026. It builds on `research/05-summary.md` (what is legal now) and `research/06-loby-pricing.md` (fees).

## What the beta is, and what it proves

**A live LOBY site where people back campaigns with non-binding pledges.** No money changes hands. It tests the three gates the feasibility research set before building payments:

| Gate | Target |
|---|---|
| Confirmed email backers | 3,000 |
| Pledged (non-binding) | €25,000 |
| Organisations asking to run a campaign | 3 or more |

**Why pledges and not payments this week:**
- Johannes's US LLC and Stripe account remove the need to wait for a Dutch BV (see the update below).
- But Stripe treats crowdfunding as a restricted business that needs approval.
- And each recipient has to agree and be signed up as a connected account.

Neither happens in five days. So this week is pledges, payments are built in test mode alongside, and real gifts can go live at the January launch if Stripe approves.

None of that fits in a week. Pledges cost nothing to build safely, and later each pledger gets one email: "Your campaign is live. Turn your pledge into a gift."

### In the beta
- **Home page:** "LOBY. Lobbying for the people." with live totals of confirmed backers and euros pledged.
- **Campaign pages:** the goal, a public budget broken into lines, milestones, the recipient and whether they have confirmed, and a progress bar counting confirmed pledges only.
- **Pledge flow:** amount, email and country, with explicit consent, then a confirmation email (double opt-in). A pledge counts only once confirmed.
- **"Start a campaign" form** for organisations, which records them against the third gate.
- **How it works and fees:** the 5% / 3% / 1% tiers and the "of your €50, €46.50 reaches the campaign" example.
- **Public ledger:** LOBY's own costs and founder pay, starting at €0.
- **Legal pages:** privacy notice, terms ("pledges are non-binding; no money is collected during the beta") and an imprint naming who runs the site.

### Not in the beta
- Payments, card details, holding money.
- Anything that sells or promotes a psilocybin product.
- User accounts, comments, campaign self-service and an admin interface. In week one, campaigns are edited in Supabase's table editor.
- A Dutch-language version (January).

## Update 14 Dec: running LOBY through Johannes's US LLC and Stripe

**What changes for the better**
- **No need to wait for a Dutch BV.** The LLC can run LOBY and sign the Stripe agreement now.
- **Stripe can pay EU and UK recipients.** Stripe Connect lets a US platform pay connected accounts in the US, UK, EEA, Canada and Switzerland. Cross-border payouts cost from 0.25% of payout volume ([Stripe](https://docs.stripe.com/connect/connect-cross-border-payouts); [pricing](https://stripe.com/connect/pricing)). PAREA, OPEN Foundation and Drug Science can all be paid directly.
- **Charitable fundraising is supported on US Stripe accounts,** which it is not for Dutch accounts (03).

**What to do differently**
1. **Open a separate Stripe account for LOBY under the LLC.** Don't add it to the account the LLC already uses. If Stripe reviews or freezes LOBY as a restricted business, or a campaign draws disputes, the hold would hit your existing business's money too. Use one login with two accounts, each with its own business description and bank payout.
2. **Describe it exactly:** "Donation-based crowdfunding for lawful advocacy campaigns by vetted organisations. No rewards, no products, funds paid directly to recipients via Connect." Ask Stripe for crowdfunding approval on day one; it can take time.
3. **South Africa is not on Stripe's cross-border list.** An SA legal fund can't be paid through Connect directly. Route it through a UK or EU partner organisation, or leave it until later.
4. **Take the fee from the gift, not on top of it.** LOBY's fee is then charged to the campaign, not the donor, which should keep it business-to-business for VAT and sales tax. Your accountant should confirm, and also how the fees count as LLC income.

**New compliance items from being a US company**
- **California.** A "charitable fundraising platform" must register with the Attorney General (Form PL-1) *before* enabling solicitations for charities from California ([CA AG](https://oag.ca.gov/charities/pl); [AB 488](https://leginfo.legislature.ca.gov/faces/billNavClient.xhtml?bill_id=202120220AB488)). The beta has no payments, so this isn't urgent yet. Before real gifts go live, either register or block California donors to charity campaigns. Check other states with a US lawyer.
- **No US ballot-measure campaigns.** Foreign money is banned in 25 states (01), and many donors will be foreign. Stay off US ballot measures.
- **GDPR still applies, plus one extra step.** A company outside the EU that targets EU users and processes political-opinion data needs an **EU representative** (GDPR art. 27). The exemption covers only occasional processing with no large-scale special-category data ([art. 27](https://gdpr-info.eu/art-27-gdpr/)). Appoint one before the January launch: a paid representative service, or Stef's future Dutch entity. Keep the data in Supabase's EU region.
- **Imprint:** the LLC's legal name, registered address and a contact email.

**Agree ownership with Stef in writing first.** If LOBY runs inside your LLC, Stef's share in LOBY and MAGIC needs to be on paper before money flows: who owns what, how founder pay is decided, and what happens if one of you steps back. A one-page founder agreement now prevents the hardest conversation later.

## Stack

You already have all of these.

| Piece | Choice | Why |
|---|---|---|
| Domain | **loby.community** (available, $14.99 first year, **renews at $50.10**) plus **joinloby.com** ($11.90 a year) as the .com redirect | loby.org, .eu, .nl and .app are taken. loby.co and loby.vote are free but pricier or less clear |
| Site | Next.js on **Vercel**, team "johannes-7130's projects", from the `getluckyjo/drinkmagic` repo | The same setup as your other projects |
| Database | A new **Supabase** project `loby-beta` in **eu-west-1** (Ireland), with the data kept in the EU | Your organisation already has 7 projects there |
| Email | **Resend**, sending from loby.community | Double opt-in and notifications |
| Spam protection | Cloudflare Turnstile on the forms | Stops fake pledges inflating the totals |
| Analytics | Vercel Web Analytics (no cookies) | No cookie banner needed |
| Look | Taken from the one-pager: ink #1a221f, lime #c6f24a, paper #f7f5ef, Lato | |

**Data model** (Postgres, with row-level security everywhere):
- `campaigns`, `budget_lines`, `milestones`: publicly readable; edited by you in Supabase.
- `pledges`: email, amount, country, consent time, confirmation time and token. **Never publicly readable.** Only a public view of totals (confirmed count and sum per campaign) is exposed.
- `applications`: organisations proposing campaigns. Private.
- `ledger_entries`: LOBY's own costs. Public.

**Privacy point to get right:** a pledge to a law-reform campaign reveals a political opinion. Under GDPR that is *special category* data (art. 9), so it needs **explicit consent**:
- an unticked checkbox naming the campaign;
- no sharing with anyone, the campaign included, until the backer agrees;
- deletion on request;
- the data kept in the EU.

## Day by day

| Day | Claude (build) | Johannes | Stef |
|---|---|---|---|
| **Mon 14** | Set up the Next.js app in the repo; design tokens from the one-pager; draft outreach emails | Approve the domain purchase and the new Supabase and Vercel projects; decide whose name and address go in the imprint | **Take down the MAGIC cart, the psilocybin claims and the museum claims** (a prerequisite: LOBY will link to MAGIC) |
| **Tue 15** | Database schema, security rules and test data; home page; how-it-works and fees page | **Open the separate LOBY Stripe account under the LLC, turn on Connect and ask for crowdfunding approval.** Send outreach: 3–5 possible MAGIC recipients (PAREA, OPEN Foundation, Drug Science, an SA legal fund) and 3–5 people with **unrelated** causes who could run campaign 2 and 3 | *Starry Dawn* artwork files; MAGIC campaign copy, starting from the rewrites in `04-positioning.md` §6 |
| **Wed 16** | Campaign page; pledge flow with confirmation email (Resend) and Turnstile; verify the email domain | Follow up on outreach; write the founder bios; draft the one-page founder agreement with Stef | Review the campaign page with real copy |
| **Thu 17** | Start-a-campaign form; public ledger; privacy, terms and imprint pages; analytics; security checks (pledges must not be publicly readable); **Stripe Connect onboarding and checkout in test mode, switched off** | Book an hour with a lawyer on the privacy notice, pledge wording, the EU representative and California registration | Final art and copy approval |
| **Fri 18** | Load the content; test on mobile, accessibility and email delivery; staging link to you both | **Soft launch** to 30–50 people from your networks by WhatsApp and email | Share with your network and patrons |
| **Sat–Sun** | Fix feedback; a weekly dashboard of the three gates | Decide the public launch date | |

**Launch timing:** this is Christmas week, when attention is low. Soft-launch now to learn, and do the public launch in the **second week of January**, after the holidays. That also gives time for recipients to confirm and for campaigns 2 and 3 to arrive.

## Which campaigns go live

- **MAGIC · *Starry Dawn*:** pledging for safe, legal, supervised access to psilocybin therapy.
  - Until partners give written consent, the recipient line reads: "Recipients being confirmed. Named before any money moves."
  - The art edition is sold separately on Stef's site, never through LOBY's pledge flow.
- **Campaigns 2 and 3:** whatever unrelated causes say yes this week.
- **If none say yes in time:** show an open call ("Your cause here: start a campaign") and label the site **beta**. Don't invent campaigns or name organisations without their consent.

## Costs this week

All prices are list prices; check them when buying.
- **Domains:** about $27 for the first year (loby.community renews at about $50 a year).
- **Supabase:** about $10 a month for one more project on your paid plan.
- **Vercel:** $0 if your plan already allows commercial use, otherwise Pro at $20 a month.
- **Resend:** free up to 3,000 emails a month (100 a day). Upgrade (about $20 a month) only if the launch goes past that.
- **Turnstile and analytics:** free.
- **Dutch lawyer:** one hour, roughly €150–300 (estimate).

**Total: about €30 now, then €10–50 a month, plus the lawyer.**

## After the beta (not this week)

1. Once Stripe approves and at least one recipient has agreed and finished onboarding, switch on the test-mode payments for the **January launch**. Recipients are connected accounts, LOBY's fee is taken at payment time, and LOBY never holds the money.
2. Before real gifts: appoint the EU representative, deal with California (register or block), and sign the founder agreement. A Dutch BV becomes optional, useful later for Stef's EU presence.
3. Email confirmed pledgers to turn their pledges into gifts, campaign by campaign.
4. Dutch-language version; campaign self-service; a simple admin interface.

## Risks

- **Pledges are not money.** Only some will convert, so treat the pledge total as a demand signal, not revenue.
- **MAGIC could define LOBY.** Hold the public launch until there is at least one unrelated campaign, or a clear open call.
- **Fake or duplicate pledges.** Turnstile, double opt-in, one pledge per email per campaign, and counting confirmed pledges only.
- **Naming partners without consent.** Don't; show "being confirmed".
- **Personal data.** Political-opinion data needs explicit consent and EU storage. Get the lawyer's review before the public launch.
