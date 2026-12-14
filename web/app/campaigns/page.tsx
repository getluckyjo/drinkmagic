import type { Metadata } from "next";
import { CampaignCard } from "@/components/campaign-card";
import { photos, PhotoBand } from "@/components/campaign-photos";
import { ButtonLink, label, PageHeader, prose, SectionHead, wrap } from "@/components/ui";
import { listCampaigns, listExamples } from "@/lib/data";

export const metadata: Metadata = { title: "Campaigns" };

export default async function CampaignsPage() {
  const campaigns = await listCampaigns();
  const open = campaigns.filter((c) => c.status === "live");
  const past = campaigns.filter((c) => c.status !== "live");
  const examples = listExamples();

  return (
    <main id="main" className="flex-1">
      <PageHeader
        eyebrow="Campaigns"
        title={open.length ? "Fund the change." : "The first campaigns are on their way."}
        intro="Every campaign is run by a registered US nonprofit, with a public budget, milestones and the names of the people doing the work. Any lawful cause, from either side."
      />

      <section className={`${wrap} pb-16`} aria-labelledby="open-heading">
        <h2 id="open-heading" className="sr-only">
          Open campaigns
        </h2>
        {open.length ? (
          <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {open.map((c) => (
              <li key={c.slug}>
                <CampaignCard c={c} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="grid gap-6 border-t border-ink pt-10 lg:grid-cols-12">
            <p className={`${prose} lg:col-span-7`}>
              We&rsquo;re vetting the first organizations now: their IRS status, their state
              registration, and their plan. Campaigns appear here once a nonprofit has agreed in
              writing and its budget and milestones are public.
            </p>
            <div className="lg:col-span-5 lg:text-right">
              <ButtonLink href="/start">Apply to run a campaign</ButtonLink>
            </div>
          </div>
        )}
      </section>

      {past.length > 0 && (
        <section className={`${wrap} pb-16`}>
          <SectionHead eyebrow="Funded and finished" title="Past campaigns." />
          <p className={`${prose} mt-4 max-w-2xl`}>
            They stay public, with every report and every dollar, for good.
          </p>
          <ul className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {past.map((c) => (
              <li key={c.slug}>
                <CampaignCard c={c} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className={`${wrap} pb-20`} aria-labelledby="examples-heading">
        <div className="border-t border-ink pt-10">
          <p className={label}>Examples</p>
          <h2 id="examples-heading" className="font-display mt-3 text-4xl font-extrabold uppercase leading-[0.9] sm:text-5xl">
            What a campaign looks like.
          </h2>
          <p className={`${prose} mt-4 max-w-2xl`}>
            Two invented campaigns at two stages: one taking pledges, one funded and reporting back.
            Use them to see what backers see, and what your organization would publish.
          </p>
        </div>
        <ul className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {examples.map((c) => (
            <li key={c.slug}>
              <CampaignCard c={c} />
            </li>
          ))}
        </ul>
      </section>
      <PhotoBand photo={photos.immune} id="cause-heading" eyebrow="Any lawful cause" title="Your cause deserves a lobby.">
        <p>Run by registered nonprofits, funded by the people who care, published line by line.</p>
      </PhotoBand>
    </main>
  );
}
