import type { Metadata } from "next";
import { photos, PhotoBand } from "@/components/campaign-photos";
import { DocSections } from "@/components/doc-page";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "About" };

const sections = [
  {
    title: "Why LOBY",
    body: (
      <>
        <p>
          Corporations have lobbyists. Candidates have super PACs. Most people have a petition and a
          share button.
        </p>
        <p>
          LOBY lets ordinary Americans pool small amounts to fund professional, lawful advocacy for
          the causes they believe in: the research, the lawyers, the meetings and the public pressure
          that change actually takes. And it shows where every dollar goes.
        </p>
      </>
    ),
  },
  {
    title: "Independent",
    body: (
      <p>
        LOBY takes no side. Any lawful cause can apply, under the same published rules, and we host
        campaigns from across the spectrum. We don&rsquo;t host candidates, parties, PACs or ballot
        measures.
      </p>
    ),
  },
  {
    title: "How LOBY is paid",
    body: (
      <p>
        One fee on money that reaches a campaign: 5% on the first $50k, 3% to $250k, 1% above. No
        tips, no ads, no selling data. Our own books, founder pay included, are public on the ledger
        page.
      </p>
    ),
  },
  {
    title: "Who runs it",
    body: (
      <p>
        LOBY is operated by a US limited liability company. Its legal name, address and the names
        of the people behind LOBY, with their roles and pay, will be published here before the
        public launch.
      </p>
    ),
  },
];

export default function AboutPage() {
  return (
    <main id="main" className="flex-1">
      <PageHeader eyebrow="About" title="Lobbying for the people." />
      <div className="mb-12">
        <PhotoBand photo={photos.standing} id="counted-heading" eyebrow="Why LOBY" title="Stand up. Be counted." />
      </div>
      <DocSections sections={sections} />
    </main>
  );
}
