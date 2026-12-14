import type { Metadata } from "next";
import Link from "next/link";
import { StepTiles, type Tile } from "@/components/step-tiles";
import { label, PageHeader, prose, SectionHead, wrap } from "@/components/ui";

export const metadata: Metadata = { title: "Our promises" };

const emails = [
  ["When you pledge", "A link to confirm it", "LOBY"],
  ["When you confirm", "What happens next, and the tax status of a gift", "LOBY"],
  ["Every month", "An update from the campaign", "The campaign, sent by LOBY"],
  ["At each milestone", "What was delivered, or why it wasn’t", "The campaign, sent by LOBY"],
  ["If the budget changes", "The old and new figures, and why", "The campaign, sent by LOBY"],
  ["When gifts open", "One email: turn your pledge into a gift?", "LOBY"],
  ["When it ends", "The final report on every dollar", "The campaign, sent by LOBY"],
  ["Only if you ask", "LOBY’s monthly ledger: what came in, what went out", "LOBY"],
] as const;

const lines: ReadonlyArray<Tile> = [
  { icon: "ban", title: "No elections", body: "No candidates, parties, PACs or ballot measures." },
  { icon: "scale", title: "No sides", body: "Any lawful cause can apply, under the same rules." },
  { icon: "launch", title: "No promised outcomes", body: "Campaigns promise work, and report on it." },
  { icon: "eye", title: "No names", body: "We never show who backed what. Only totals are public." },
];

export default function Promises() {
  return (
    <main id="main" className="flex-1">
      <PageHeader
        eyebrow="Our promises"
        title="Updates, not appeals."
        intro="Every email you can get from us, and the lines LOBY won’t cross."
      />

      <section className={`${wrap} pb-16`} aria-labelledby="emails-heading">
        <SectionHead id="emails-heading" eyebrow="What you’ll hear from us" title="Eight emails. That’s all." />
        <div className="mt-8 overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">Every email a backer can receive</caption>
            <thead>
              <tr className={`${label} text-muted`}>
                <th scope="col" className="pb-3 font-medium">When</th>
                <th scope="col" className="pb-3 font-medium">What</th>
                <th scope="col" className="hidden pb-3 font-medium sm:table-cell">From</th>
              </tr>
            </thead>
            <tbody>
              {emails.map(([when, what, from]) => (
                <tr key={when} className="border-t border-ink">
                  <th scope="row" className="py-4 pr-4 font-semibold">{when}</th>
                  <td className="py-4 pr-4">{what}</td>
                  <td className={`${label} hidden py-4 sm:table-cell`}>{from}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={`${prose} mt-6 max-w-3xl`}>
          At most one campaign email a week, except milestone reports. Every email has a link to
          stop. We never sell or share your email, and never send appeals for other campaigns
          unless you ask.
        </p>
      </section>

      <section className={`${wrap} pb-24`} aria-labelledby="lines-heading">
        <SectionHead id="lines-heading" eyebrow="What LOBY won’t do" title="The lines we don’t cross." />
        <StepTiles items={lines} numbered={false} four />
        <p className="mt-8">
          <Link href="/rules" className="font-semibold underline underline-offset-4">
            Read the full campaign rules
          </Link>
        </p>
      </section>

    </main>
  );
}
