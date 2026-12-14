import type { Metadata } from "next";
import { FeeCalculator } from "@/components/fee-calculator";
import { photos, PhotoBand } from "@/components/campaign-photos";
import { label, PageHeader, prose, SectionHead, wrap } from "@/components/ui";
import { getLedger } from "@/lib/data";
import { money } from "@/lib/format";

export const metadata: Metadata = { title: "The ledger" };

const tiers = [
  ["First $50,000 a campaign raises", "5%", "$2.50 on a $50 gift"],
  ["$50,000 to $250,000", "3%", "$1.50 on a $50 gift"],
  ["Above $250,000", "1%", "$0.50 on a $50 gift"],
] as const;

const promises = [
  "A fee only on money that reaches a campaign.",
  "No tips, default or otherwise.",
  "Card processing passed on at cost, never marked up.",
  "Our fee refunded whenever a gift is refunded.",
  "Donor money never held by LOBY.",
  "Our own books published here, founder pay included.",
];

const KIND = { income: "Income", cost: "Cost", founder_pay: "Founder pay" } as const;

export default async function LedgerPage() {
  const entries = await getLedger();

  return (
    <main id="main" className="flex-1">
      <PageHeader
        eyebrow="The ledger"
        title="Every cost, in public."
        intro="What LOBY charges, what it costs to run, and what its founders are paid. If we ask campaigns to show every dollar, we show ours."
      />

      <section className={`${wrap} grid gap-12 pb-16 lg:grid-cols-12`}>
        <div className="lg:col-span-7">
          <SectionHead eyebrow="Fees" title="One fee, falling as campaigns grow." />
          <table className="mt-8 w-full border-collapse text-left">
            <caption className="sr-only">LOBY&rsquo;s fee schedule</caption>
            <thead>
              <tr className={`${label} text-muted`}>
                <th scope="col" className="pb-3 font-medium">Raised by the campaign</th>
                <th scope="col" className="pb-3 font-medium">Fee</th>
                <th scope="col" className="hidden pb-3 font-medium sm:table-cell">Example</th>
              </tr>
            </thead>
            <tbody>
              {tiers.map(([band, rate, ex]) => (
                <tr key={band} className="border-t border-ink">
                  <th scope="row" className="py-4 pr-4 font-normal">{band}</th>
                  <td className="py-4 pr-4 font-display text-3xl font-extrabold">{rate}</td>
                  <td className="hidden py-4 font-mono text-sm sm:table-cell">{ex}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className={`${prose} mt-6`}>
            Like tax brackets: each rate applies only to the part of a campaign&rsquo;s total in its
            band. A campaign that raises $100,000 pays $2,500 on the first $50,000 and $1,500 on the
            next $50,000.
          </p>
          <ul className={`${prose} mt-8 grid gap-3 sm:grid-cols-2`}>
            {promises.map((p) => (
              <li key={p} className="border-t border-ink pt-3">{p}</li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-5">
          <FeeCalculator />
        </div>
      </section>

      <section className={`${wrap} pb-24`} aria-labelledby="books-heading">
        <div className="border-t border-ink pt-10">
          <p className={label}>LOBY&rsquo;s books</p>
          <h2 id="books-heading" className="font-display mt-3 text-4xl font-extrabold uppercase leading-[0.9] sm:text-5xl">
            What came in. What went out.
          </h2>
        </div>
        {entries && entries.length ? (
          <div className="mt-8 overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left">
              <caption className="sr-only">LOBY&rsquo;s income and costs</caption>
              <thead>
                <tr className={`${label} text-muted`}>
                  <th scope="col" className="pb-3 font-medium">Date</th>
                  <th scope="col" className="pb-3 font-medium">Type</th>
                  <th scope="col" className="pb-3 font-medium">What</th>
                  <th scope="col" className="pb-3 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((e) => (
                  <tr key={e.id} className="border-t border-ink">
                    <td className="py-3 pr-4 font-mono text-sm">{e.occurredOn}</td>
                    <td className={`${label} py-3 pr-4`}>{KIND[e.kind]}</td>
                    <td className="py-3 pr-4">
                      {e.description}
                      <span className="block text-sm text-muted">{e.category}</span>
                    </td>
                    <td className="py-3 text-right font-mono">
                      {e.kind === "income" ? "" : "− "}
                      {money(e.amountCents, { cents: true })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className={`${prose} mt-6 max-w-2xl`}>
            The books open with the beta. Every cost, every fee received and all founder pay will be
            listed here as it happens, starting from zero.
          </p>
        )}
      </section>
      <PhotoBand photo={photos.portrait} id="hide-heading" eyebrow="Accountability" title="Nothing to hide.">
        <p>Every fee, every cost and every salary, published.</p>
      </PhotoBand>
    </main>
  );
}
