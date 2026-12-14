import type { Metadata } from "next";
import Link from "next/link";
import { photos, PhotoBand } from "@/components/campaign-photos";
import { ButtonLink, label, PageHeader, prose, SectionHead, wrap } from "@/components/ui";

export const metadata: Metadata = { title: "How it works" };

const backer = [
  ["Find a campaign", "Each one names the change it wants, who runs it, what it costs and when things happen."],
  ["Pledge", "Choose an amount. In the beta, a pledge is a promise, not a payment."],
  ["Confirm", "Click the link we email you. Only confirmed pledges count in the totals."],
  ["Follow", "Monthly updates, milestone reports and every dollar spent, on the page and by email."],
  ["Give", "When gifts open in January, we email you once. Turn your pledge into a gift, or don't."],
  ["See it through", "A final report on every dollar within 60 days of the campaign's end."],
] as const;

const org = [
  ["Apply", "A short form: your organization, the change, a rough budget and timeline."],
  ["Checks", "IRS status, state registration and good standing. For 501(c)(3)s, your lobbying limits."],
  ["Build", "We write the page with you. You approve it, and sign a short agreement."],
  ["Launch", "Pledges in the beta; gifts into your own Stripe account from January."],
  ["Report", "An update every month and a report on each milestone. Spending against budget."],
  ["Close", "A final report. The page stays public for good."],
] as const;

const emails = [
  ["When you pledge", "A link to confirm it", "LOBY"],
  ["When you confirm", "What happens next, and the tax status of a gift", "LOBY"],
  ["Every month", "An update from the campaign", "The campaign, sent by LOBY"],
  ["At each milestone", "What was delivered, or why it wasn't", "The campaign, sent by LOBY"],
  ["If the budget changes", "The old and new figures, and why", "The campaign, sent by LOBY"],
  ["When gifts open", "One email: turn your pledge into a gift?", "LOBY"],
  ["When it ends", "The final report on every dollar", "The campaign, sent by LOBY"],
  ["Only if you ask", "LOBY's monthly ledger: what came in, what went out", "LOBY"],
] as const;

function Steps({ items }: { items: ReadonlyArray<readonly [string, string]> }) {
  return (
    <ol className="mt-8 grid border-t border-ink sm:grid-cols-2 lg:grid-cols-3">
      {items.map(([t, d], i) => (
        <li key={t} className="border-b border-ink py-6 sm:pr-6">
          <p className={`${label} text-muted`}>0{i + 1}</p>
          <p className="mt-2 text-xl font-semibold">{t}</p>
          <p className="mt-2 text-[16px] leading-[1.5]">{d}</p>
        </li>
      ))}
    </ol>
  );
}

export default function HowItWorks() {
  return (
    <main id="main" className="flex-1">
      <PageHeader
        eyebrow="How it works"
        title="Three steps. No mystery."
        intro="Pick a campaign, fund it together, follow the money. Here is every step, for backers and for the nonprofits that run campaigns, and exactly how money moves."
      />

      <section className={`${wrap} pb-16`}>
        <SectionHead eyebrow="For backers" title="From pledge to final report." />
        <Steps items={backer} />
      </section>

      <section className={`${wrap} pb-16`}>
        <SectionHead eyebrow="For nonprofits" title="From application to close." />
        <Steps items={org} />
        <p className="mt-6">
          <ButtonLink href="/start">Apply to run a campaign</ButtonLink>
        </p>
      </section>

      <section className="bg-ink text-paper">
        <div className={`${wrap} grid gap-10 py-16 lg:grid-cols-12`}>
          <div className="lg:col-span-4">
            <p className={label}>How money moves</p>
            <h2 className="font-display mt-3 text-5xl font-extrabold uppercase leading-[0.9]">
              Straight to the nonprofit.
            </h2>
            <span aria-hidden="true" className="mt-6 block h-1.5 w-16 bg-signal" />
          </div>
          <ol className={`${prose} space-y-6 lg:col-span-8`}>
            <li>
              <strong>Now, in the beta:</strong> no money moves. You pledge, you confirm by email,
              and your pledge counts in the campaign&rsquo;s public total.
            </li>
            <li>
              <strong>From January:</strong> you give on the campaign page. Your card is charged on
              the nonprofit&rsquo;s own Stripe account, so the money is theirs at that moment. LOBY
              never holds it.
            </li>
            <li>
              <strong>LOBY&rsquo;s fee</strong> is taken at the same moment: 5% on the first $50k a
              campaign raises, 3% to $250k, 1% above. Card processing is passed on at cost. There is
              no tip, default or otherwise. The page shows what reaches the campaign before you give.
            </li>
            <li>
              <strong>Your receipt</strong> comes by email within 5 business days, in the
              nonprofit&rsquo;s name. Gifts to 501(c)(3)s are tax-deductible as the law allows. Gifts
              to 501(c)(4)s are not tax-deductible as charitable contributions.
            </li>
            <li>
              <strong>If a campaign raises less than its goal,</strong> the nonprofit carries out the
              budget in the order it published, and says what it cut. If it raises more, the stretch
              lines are funded, then the campaign closes.
            </li>
            <li>
              <strong>Refunds:</strong> if a gift is refunded, LOBY refunds its fee too.
            </li>
          </ol>
        </div>
      </section>

      <section className={`${wrap} py-16`}>
        <SectionHead eyebrow="What you'll hear from us" title="Updates, not appeals." />
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-left">
            <caption className="sr-only">Every email a backer can receive</caption>
            <thead>
              <tr className={`${label} text-muted`}>
                <th scope="col" className="pb-3 font-medium">When</th>
                <th scope="col" className="pb-3 font-medium">What</th>
                <th scope="col" className="pb-3 font-medium">From</th>
              </tr>
            </thead>
            <tbody>
              {emails.map(([when, what, from]) => (
                <tr key={when} className="border-t border-ink">
                  <th scope="row" className="py-4 pr-4 font-semibold">{when}</th>
                  <td className="py-4 pr-4">{what}</td>
                  <td className={`${label} py-4`}>{from}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={`${prose} mt-6 max-w-3xl`}>
          At most one campaign email a week, except milestone reports. Every email has a link to
          stop. We never sell or share your email, and never send you appeals for other campaigns
          unless you ask.
        </p>
      </section>

      <section className={`${wrap} pb-24`}>
        <div className="grid gap-8 border-t border-ink pt-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHead eyebrow="What LOBY won't do" title="The lines we don't cross." />
          </div>
          <ul className={`${prose} grid gap-4 sm:grid-cols-2 lg:col-span-8`}>
            <li className="border-t border-ink pt-3">Host candidates, parties, PACs or ballot measures.</li>
            <li className="border-t border-ink pt-3">Choose sides. Any lawful cause can apply, under the same rules.</li>
            <li className="border-t border-ink pt-3">Promise outcomes. Campaigns promise work, and report on it.</li>
            <li className="border-t border-ink pt-3">Show who backed what. Only totals are public.</li>
          </ul>
        </div>
        <p className="mt-8">
          <Link href="/rules" className="font-semibold underline underline-offset-4">Read the full campaign rules</Link>
        </p>
      </section>
      <PhotoBand photo={photos.embrace} id="together-heading" eyebrow="Together" title="Nobody does this alone.">
        <p>Pool what you can with people who care about the same thing, and watch every dollar at work.</p>
      </PhotoBand>
    </main>
  );
}
