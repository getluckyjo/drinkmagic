# LOBY gifting procedure: compliance fact-check

14 December 2026. Checks the planned US gifting flow (Stripe Connect direct charges, 5/3/1% fee, pledge beta converting to gifts in January 2027) against primary sources: Stripe docs, IRS, statute text and the California Attorney General. Direct fetches of docs.stripe.com and irs.gov were blocked in this session, so those pages were read through a scraping service; the URLs below are the originals. This is research, not legal advice. A US nonprofit lawyer should confirm the California points before the beta goes live.

Confidence: **high** = read in a primary source today; **medium** = primary source supports it, but some inference or an older source; **low** = secondary source only, or not verified.

## 1. Stripe Connect direct charges

- **Who pays Stripe's fee.** It depends on a setting chosen when the account is created. It can't be changed later. With `controller.fees.payer = account` (v1) or `fees_collector = stripe` (v2), Stripe takes its fee from the nonprofit's account and LOBY's application fee comes on top. Accounts made as `type=standard` work this way. With `application`, LOBY pays Stripe and must build Stripe's fee into the application fee. Under `account`, dispute fees also fall on the nonprofit. [Fee behavior](https://docs.stripe.com/connect/direct-charges-fee-payer-behavior). **High.**
- **`application_fee_amount`.** It must be positive and less than the charge. Stripe adds no fee on top of it. Stripe's example: on a $10 charge with a $1.23 application fee, $1.23 goes to the platform and $8.18 stays with the connected account ($10 − $0.59 Stripe fee − $1.23). [Direct charges](https://docs.stripe.com/connect/direct-charges). **High.**
- **Refunds.** The platform can refund for the connected account. **The application fee is not refunded automatically.** Pass `refund_application_fee=true`. A full refund returns the whole fee; a partial refund returns a proportional share. On disputes, Stripe never returns the application fee automatically, whatever the outcome. LOBY must refund it by hand. [Direct charges, refunds](https://docs.stripe.com/connect/direct-charges); [Fee behavior, disputes](https://docs.stripe.com/connect/direct-charges-fee-payer-behavior). **High.**
- **Checkout on a connected account.** Yes. Create the Checkout Session with the `Stripe-Account` header and `payment_intent_data[application_fee_amount]`. Checkout then shows the nonprofit's branding. [Direct charges](https://docs.stripe.com/connect/direct-charges). **High.**
- **Which account setup.** Standard, Express and Custom are now marked "legacy" and "deprecated… don't use them for new integrations". Stripe recommends controller properties or Accounts v2. For direct charges it recommends accounts "that have access to the full Stripe Dashboard". It says not to use direct charges with the Express- or Custom-style fee settings. So the fit is: full Dashboard, fees paid by the account, Stripe responsible for losses. That is the Standard-equivalent setup. On legacy Standard, the connected account carries fraud and dispute liability for direct charges. [Account types](https://docs.stripe.com/connect/accounts); [Fee behavior](https://docs.stripe.com/connect/direct-charges-fee-payer-behavior). **High.**
- **Visibility catch.** PaymentIntents and Charges live on each nonprofit's account, not on LOBY's. Reporting means querying each connected account. [Direct charges](https://docs.stripe.com/connect/direct-charges). **High.**

## 2. Stripe saved cards for later charging

- **Yes, it can be done.** Checkout in `setup` mode uses SetupIntents to save a card without charging it. [Checkout save-and-reuse](https://docs.stripe.com/payments/checkout/save-and-reuse). **High.** Creating it directly on the nonprofit's account uses the same `Stripe-Account` header as any Connect call. [Connect authentication](https://docs.stripe.com/connect/authentication). **Medium** (general Connect rule; no example in the docs specifically for setup mode).
- **Alternative:** save the card on LOBY's platform account and clone it to the nonprofit's account. Cloning works only for `card` and `us_bank_account`. A charge consumes the clone. For repeat charges, attach the clone to a Customer on the connected account. [Share payment methods](https://docs.stripe.com/connect/direct-charges-multiple-accounts). **High.**
- **Failure handling.** Charge later with `off_session=true`. Stripe asks the bank for an authentication exemption, but "a later payment might still require customer authentication". A failure returns HTTP 402 with status `requires_payment_method`. If the decline code is `authentication_required`, email the donor to come back and authenticate. [Save and reuse](https://docs.stripe.com/payments/save-and-reuse); [Off-session SCA](https://support.stripe.com/questions/manual-confirmation-for-off-session-payments-requiring-strong-customer-authentication-%28sca%29). **High.**
- **Consent rules.** The terms must state: the donor's agreement to payments "for specified transactions", the anticipated timing and frequency, and how the amount is set. Collect explicit consent (a checkbox), keep a record of it, and use the card only for that purpose. [Save and reuse, Compliance](https://docs.stripe.com/payments/save-and-reuse). **High.** Stripe's new Off-Session Payments API, which retries failed charges automatically, is in private preview only. [Off-session payments](https://docs.stripe.com/payments/off-session-payments). **High.**
- **Not verified:** card authorisation holds expire after a few days (7 for most online card payments, from memory), so a hold can't last for the whole campaign. Check this before designing all-or-nothing.

## 3. Stripe nonprofit discount

- **Eligibility** (page modified 11 Dec 2026): a registered nonprofit with valid tax documents, in an eligible region (the US is one), with **at least 80% of Stripe volume from tax-deductible donations**. Membership fees, tuition, tickets, registration fees and auctions don't count towards the 80%. Apply through Stripe support with your EIN or IRS 501(c)(3) letter. Stripe decides "in its sole discretion". It is a "Preview Service" with 30 days' notice of fee increases. [Nonprofit pricing program](https://support.stripe.com/questions/nonprofit-pricing-program). **High.**
- **Rate:** Stripe's page no longer states it. Third parties say 2.2% + 30¢ [Givebutter](https://givebutter.com/blog/stripe-for-nonprofits). **Low.**
- **501(c)(4)s:** the page doesn't mention them. Gifts to a c4 aren't tax-deductible, so a c4 would very likely fail the 80% test. **Medium** (inference).
- With the account-pays setup, any discount would apply to the nonprofit's own account. Whether Stripe grants it to accounts created through a platform: **unverified; ask Stripe.**

## 4. Stripe policy

- "Crowdfunding and fundraising" is **restricted, not prohibited** (list updated 22 Sep 2026). It covers fundraising by nonprofits, charities and political organisations; "crowdfunding platforms"; and "organizations fundraising for a charitable purpose" (supported in the US). Restricted means extra due diligence. Approval applies to each service separately and "may be modified or revoked". [Restricted businesses](https://stripe.com/legal/restricted-businesses). **High.**
- Stripe's FAQ (modified 9 Dec 2026) defines an **"approved crowdfunding platform"**: one "approved by Stripe to use Stripe Connect to enable its users to raise money via final pledges from donors". Nonprofits on an approved platform need no approval of their own. Accounts can be restricted for "crowdfunding without approval". "Most registered charities may use Stripe." [Restricted businesses FAQ](https://support.stripe.com/questions/prohibited-and-restricted-businesses-list-faqs). **High.**
- Stripe says it does "not restrict access… based on political viewpoints". It also prohibits processing "where there is no bona fide… donation accepted". [Restricted businesses](https://stripe.com/legal/restricted-businesses). **High.**

## 5. IRS acknowledgment rules (501(c)(3) gifts)

- **$250 or more:** the donor can't deduct the gift without a contemporaneous written acknowledgment from the donee organisation. It must show: the charity's name; the cash amount; whether any goods or services were given; and if so, a description and good-faith estimate of their value. [IRS: written acknowledgments](https://www.irs.gov/charities-non-profits/charitable-organizations/charitable-contributions-written-acknowledgments); [26 USC 170(f)(8)](https://www.law.cornell.edu/uscode/text/26/170). **High.**
- "Contemporaneous" means received by the earlier of the date the donor files the return or its due date. Email is fine. Each payment is tested on its own; payments aren't added together. The donor is responsible for getting the acknowledgment. For any cash gift, the donor also needs a bank record or written record from the charity. [Pub 1771](https://www.irs.gov/pub/irs-pdf/p1771.pdf); [26 CFR 1.170A-13](https://www.ecfr.gov/current/title-26/section-1.170A-13). **High.**
- **Quid pro quo over $75** (relevant if campaigns offer reward tiers): the charity must give a written statement. It must say the deduction is limited to the amount above the value of what the donor received, and give a good-faith estimate of that value. The statement can go with the solicitation or the receipt. Items of insubstantial value are exempt. The penalty is $10 per gift, up to $5,000 per event or mailing. [IRS: quid pro quo](https://www.irs.gov/charities-non-profits/charitable-organizations/charitable-contributions-quid-pro-quo-contributions). **High.**
- **Who issues it.** The statute says the acknowledgment must be "by the donee organization". With direct charges, the nonprofit is the merchant of record and the donee. I found no IRS guidance on platforms issuing acknowledgments. Sending the receipt in the charity's name, as its authorised agent, is standard practice and consistent with the statute. **Medium.** California's rules expressly let a platform send tax receipts "on behalf of" the charity once the charity authorises it. [11 CCR 318(a)(9), 319](https://oag.ca.gov/system/files/media/Cal-Code-Regs-titl-11-secs-314-323.pdf). **High.**
- **Pledges aren't gifts.** A deduction is allowed only for a contribution "payment of which is made within the taxable year". [26 USC 170(a)(1)](https://www.law.cornell.edu/uscode/text/26/170). **High.**

## 6. IRC 6113: non-deductibility disclosure for 501(c)(4)s

- **Who.** Any 501(c) organisation (other than (c)(1)) that can't receive deductible gifts. This includes c4s. Every fundraising solicitation "by (or on behalf of)" the organisation must carry an "express statement (in a conspicuous and easily recognizable format)" that gifts are not deductible as charitable contributions for federal income tax purposes. "On behalf of" covers LOBY's own pages and emails. [26 USC 6113](https://www.law.cornell.edu/uscode/text/26/6113). **High.**
- **Threshold.** The rule doesn't apply if the organisation's gross receipts are "normally not more than $100,000" a year. That is a three-year average: once receipts reach $300,000 over the three-year period, the statement is due on all solicitations made more than 30 days later. Solicitations in writing, on TV or radio, or by phone are covered. Letters and calls are exempt only if they are not part of a coordinated campaign reaching more than 10 people a year. [26 USC 6113](https://www.law.cornell.edu/uscode/text/26/6113); [IRS EO topic L (2003)](https://www.irs.gov/pub/irs-tege/eotopicl03.pdf). **High.**
- **Wording** (Notice 88-120 safe harbour; use one): "Contributions or gifts to [name] are not deductible as charitable contributions for Federal income tax purposes." / "…are not tax deductible." / "…are not tax deductible as charitable contributions." **High.**
- **Placement** (print safe harbour): at least the same type size as the main message; on the reply card; as the first sentence of a paragraph or a paragraph of its own. "Disclosure statements made in the fine print will not be considered to be in compliance." No web-specific safe harbour exists. Web pages are judged on the facts and circumstances, so copy the print rules. [IRS EO topic L](https://www.irs.gov/pub/irs-tege/eotopicl03.pdf). **High** for the rules; **medium** for how they apply to the web.
- **Penalty:** $1,000 a day, up to $10,000 a year. With no cap, up to 50% of the solicitation costs, if the failure was intentional. **High** (same source).

## 7. 501(c)(3) lobbying limits

- **501(h) expenditure test** (elected on Form 5768; not open to churches or private foundations). The limit is based on exempt-purpose spending: 20% of the first $500k; $100k + 15% of the next $500k; $175k + 10% of the next $500k; $225k + 5% above $1.5m; capped at $1m. Grassroots lobbying (calls to the public to contact lawmakers) is capped at **25% of that limit**. Going over in one year costs a 25% excise tax on the excess. Normally going 150% over across four years costs the exemption. [IRS: expenditure test](https://www.irs.gov/charities-non-profits/measuring-lobbying-activity-expenditure-test); [26 USC 4911](https://www.law.cornell.edu/uscode/text/26/4911); [26 USC 501(h)](https://www.law.cornell.edu/uscode/text/26/501). **High.**
- **Substantial part test** (the default): no bright line. The IRS weighs the facts, including time (paid and volunteer) and money. Excess lobbying costs the exemption, plus a 5% tax on the organisation and on managers who knowingly agreed. [IRS: substantial part test](https://www.irs.gov/charities-non-profits/measuring-lobbying-substantial-part-test). **High.**
- **501(c)(4)s** may lobby without limit if the lobbying relates to their exempt purpose. [IRS EO topic L](https://www.irs.gov/pub/irs-tege/eotopicl03.pdf). **High.**
- **Should LOBY ask during vetting? Yes.** Every LOBY campaign is lobbying money. Example: a c3 that spends $300k a year has a $60k lobbying limit and only $15k for grassroots. One $100k "awareness plus contact your senator" campaign could put it over. LOBY doesn't pay the tax, but a campaign that breaks the charity's limit hurts donors and LOBY's name. Ask whether the charity has made the 501(h) election, and ask for the campaign budget split into direct lobbying, grassroots lobbying and other spending. (Recommendation.)

## 8. California: charitable fundraising platform law (AB 488)

Sources: [Gov. Code §12599.9](https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=GOV&sectionNum=12599.9); [11 CCR §§314–323](https://oag.ca.gov/system/files/media/Cal-Code-Regs-titl-11-secs-314-323.pdf); [AG platforms page](https://oag.ca.gov/charities/pl).

- **Register? Yes.** LOBY lists named charities to receive donations ("type A"). It also gives charities campaign pages ("type E", software for charities). Either one makes it a charitable fundraising platform if it serves people in California. Stripe is excluded as a payment processor; LOBY is not. Since **12 June 2024**, a platform must file **Form PL-1 and pay $625 before** "performing, permitting, or enabling any solicitations". AB 488 itself took effect on 1 Jan 2023. Registration lasts only for the rest of the calendar year. Renew on **Form PL-2 ($625) by 15 January** each year. File the **PL-4** annual report by **15 July**, covering the previous calendar year. Unregistered periods are still covered (reg 315(h)). **High.**
- **Disclosures**, shown "conspicuously" before the donation is completed (next to the content concerned; hyperlinks allowed for some):
  1. who the donation is made to;
  2. that the charity might not receive it, with the main reasons (not needed if there are no such cases);
  3. the maximum time to send the money, unless it is sent "contemporaneously";
  4. LOBY's fees deducted or added (card processing fees excluded);
  5. a statement on tax deductibility.

  Also: offer donors the option to share their name and contact details with the charity (reg 317(a)). If donors can designate a use, disclose that the charity may use the gift unrestricted, unless the charity agreed to honour designations. **High.**
- **Transfer deadlines** (reg 320):
  - Type A, consenting charity: within **30 days after the end of the month** of the gift. Non-consenting charity: 45 days.
  - Type E, gift made to the charity on its own page: within **5 business days**.
  - Ineligible charity: tell donors within 30 days. Donors then have 30 days to pick another charity. Send within 30 days after that.
  - Receipts within **5 business days** (reg 319). Donors must be able to check delivery within **15 business days** of sending (reg 322). Charity removal requests: within **3 business days** of verifying them.
  - Donations must be kept apart from platform funds (§12599.9(h)).

  With direct charges the money lands in the charity's account at the moment of the charge, so it is arguably sent "contemporaneously". **High** for the rules; **medium** for how they apply to direct charges.
- **Consent.** Written consent from an authorised officer before using a charity's name. The agreement (reg 318) must:
  - state the total fees and the time to send donations;
  - let the charity review and approve what is said about it;
  - set the terms for sharing donor information and honouring designations;
  - let the platform send tax receipts on the charity's behalf.

  Electronic agreements are fine. A limited "no consent" route exists, but it requires an extra disclosure and limits what can be said. **High.**
- **Not in good standing.** LOBY may not solicit for, or move money to, a charity whose exemption was revoked by the IRS or the Franchise Tax Board, or that the AG bars. LOBY may rely on machine-readable lists:
  - the IRS auto-revocation list;
  - the [FTB revoked list](https://www.ftb.ca.gov/file/business/types/charities-nonprofits/revoked-entity-list.html);
  - the AG's "May Not Operate or Solicit" list. It is published on the 1st and 3rd Wednesday of the month, with a 5-business-day grace period.

  LOBY may hold funds only until an alternate charity is chosen. If LOBY's own PL-2 or PL-4 is late, LOBY itself is not in good standing and may not operate. **High.**
- **501(c)(4)s?** The law covers "recipient charitable organizations" (charitable trustees and corporations) and "charitable purposes". Most c4s aren't charities and don't register with the AG. Some c4s that dedicated their assets to charitable purposes do register. [AG donor guide (c. 2004)](https://oag.ca.gov/sites/all/files/agweb/pdfs/charities/publications/CharitiesSolicitation.pdf). So c4 campaigns are probably outside the law. LOBY must register anyway because of its c3s. **Low–medium.** Simplest: apply the same disclosures to every campaign.
- **Not verified:** the receipt content required by Bus. & Prof. Code §§17510.3–17510.4. The site returned errors.

## 9. Verifying status with public IRS data

- **Bulk downloads, updated monthly** ([IRS bulk data](https://www.irs.gov/charities-non-profits/tax-exempt-organization-search-bulk-data-downloads)), all pipe-delimited ZIP files:
  - **Pub 78:** organisations eligible for deductible gifts, so c4s are generally absent. Names doing business under another name ("dba" names) aren't listed. Last updated 11 Nov 2026.
  - **Auto-revocation list:** last updated 11 Nov 2026.
  - **990-N e-Postcards**, plus 990 XML files.

  **High.**
- **EO Business Master File:** CSV files per state or region, cumulative. Posted 8 Dec 2026 with 1,980,059 records. An [info sheet](https://www.irs.gov/pub/foia/ig/tege/eo-info.pdf) explains the codes: the subsection code (03 or 04) and the deductibility code. [EO BMF](https://www.irs.gov/charities-non-profits/exempt-organizations-business-master-file-extract-eo-bmf). **High** for the files; **medium** for the field names (info sheet not opened).
- **Can a program use them? Yes, through the bulk files.** A nightly job can match the EIN. A current c3 has BMF subsection 03, appears in Pub 78 and is not on the revocation list. A c4 has subsection 04 and is not revoked. The online [TEOS search tool](https://www.irs.gov/charities-non-profits/search-for-tax-exempt-organizations) suits manual checks. I found no official IRS API. **Medium.** The files lag by up to a month, so re-check before each charge.
- c4s must notify the IRS within 60 days of forming, but they don't need a determination letter. A genuine c4 may therefore have no letter to show. [26 USC 506](https://www.law.cornell.edu/uscode/text/26/506). **Medium.**

## 10. Other states (short list)

- **Hawaii:** an AB 488-style law, **in force since 1 July 2026** (L 2025, c 108). Platforms must register before enabling solicitations "for purported charitable purposes". It also requires disclosures, consent, good standing, and receipts "in a manner provided by section 170(f)(8)". [HRS §467B-2.3](https://www.capitol.hawaii.gov/hrscurrent/Vol10_Ch0436-0474/HRS0467B/HRS_0467B-0002_0003.htm); [§467B-2.7](https://data.capitol.hawaii.gov/hrscurrent/Vol10_Ch0436-0474/HRS0467B/HRS_0467B-0002_0007.htm). **High** that it exists and its effective date. **Medium** on details: I read the platform-charity section and only an excerpt of §467B-2.3.
- **New York:** Exec. Law Art. 7-A regulates charities (§172) and professional fund-raisers, commercial co-venturers and fundraising counsel (§173). I found no platform-specific law. Whether a fee-taking platform counts as a "professional fund-raiser" there is **unverified**. [NY Exec. Law Art. 7-A](https://www.nysenate.gov/legislation/laws/EXC/A7-A). **Low.**
- **Massachusetts:** **not verified.** No platform law found. Blackbaud's list (updated 8 Dec 2026) names only California and Hawaii. [Blackbaud](https://webfiles-sc1.blackbaud.com/files/support/helpfiles/npoconnect/content/npo-state-cfp-laws-and-consent.html). **Low.**
- Separately, many states require the **charities** to register before soliciting their residents, online included. That is the charity's duty, but vetting should ask. (Not verified in this pass.)

## What this means for LOBY's gifting procedure

- **Gift form must show, next to the pay button:**
  - "Your gift is made to [legal name, EIN]", not to LOBY.
  - LOBY's fee in dollars (5/3/1%), with a note that card processing goes to Stripe at cost.
  - The deductibility line. For a c3: deductible as allowed by law. For a c4: the exact 6113 sentence, as its own paragraph, in body-size type.
  - The reasons a charity might not receive the gift, and the alternate-charity rule.
  - An opt-in to share the donor's name and email with the charity.
  - For reward tiers on gifts over $75: the reward's fair market value and the deductible amount.
- **Receipt**: sent by email within 5 business days of every gift, in the charity's name, with the charity's written authorisation. It shows:
  - the charity's legal name and EIN;
  - the amount and date;
  - "no goods or services were provided", or a description and good-faith value of what was given;
  - for c4s: "not deductible".

  Send one for every gift, not only gifts of $250 or more.
- **Charity agreement** (California reg 318): written consent from an authorised officer. It must cover fees, timing, approval of the campaign page, donor data, designations and permission to issue receipts. It works for all states, so use it for everyone.
- **Vetting must check:**
  - the EIN matches the IRS Business Master File, with subsection 03 or 04;
  - for c3s, a Pub 78 listing;
  - not on the IRS auto-revocation list, the FTB revoked list or the AG "May Not Operate or Solicit" list;
  - whether the charity has made the 501(h) election, and its lobbying budget, with grassroots spending at most 25% of the limit;
  - no candidate, PAC or ballot work;
  - the charity's own state registrations;
  - a full-Dashboard Stripe account owned by the charity.

  Re-check nightly and again before any charge or payout.
- **Deadlines:**
  - PL-1 and $625 *before* anything goes live to Californians.
  - PL-2 by 15 Jan every year. Registering in December 2026 means a second $625 renewal by 15 Jan 2027, days before launch.
  - PL-4 by 15 Jul.
  - Receipts within 5 business days; donor delivery status within 15 business days; charity removal requests within 3 business days.
  - Hawaii has applied since 1 Jul 2026.
- **Stripe setup:**
  - Get Stripe's written approval as a crowdfunding platform before launch, and tell Stripe about the pledge beta.
  - Create accounts with controller properties: full Dashboard, fees paid by the account, Stripe owns losses.
  - Use Checkout on the connected account with `application_fee_amount`.
  - Always refund with `refund_application_fee=true`. This puts "no fee on refunds" into practice.
  - Decide whether LOBY returns its fee on lost disputes.
- **Direct charges fit the law well:**
  - The charity is the merchant of record and the donee.
  - LOBY holds no money, so nothing is mixed with LOBY's funds.
  - Money arrives immediately.
- **Direct charges have costs:**
  - Every charity needs its own full Stripe account.
  - LOBY can't see charges centrally, so it must build reporting per account for PL-4 and for the reg 321 accounting to charities.
  - The fee band depends on the campaign's running total.
  - Dispute fees land on the charity.
  - Each charity applies for Stripe's nonprofit rate itself; eligibility through a platform is unconfirmed.
- **Pledge beta, the main legal risk:**
  - A page asking for pledges to a named charity is probably a "solicitation" under California law (unverified; ask counsel). So register and get each charity's written consent *before* the beta reaches Californians.
  - Show the same disclosures at pledge time.
- **Pledge beta, the tax timing:** pledges are not gifts. A December 2026 pledge paid in January 2027 is a 2027 deduction. Say so on the pledge page and in the conversion email, and date receipts on the day of the charge.
- **Pledge-to-gift conversion:**
  - With no card saved in the beta, every conversion is a fresh Checkout, so expect drop-off.
  - Saving a card at pledge time would need off-session consent terms (timing, amount), and charges could fail with `authentication_required`. That undercuts "non-binding".
  - Re-check the charity's good standing at conversion.
- **Later all-or-nothing or milestones:** this works with Checkout setup mode on the charity's account. It needs explicit consent with a stored record, and a process for emailing donors when charges fail. Authorisation holds won't last a campaign (unverified, see section 2).
