import type { Metadata } from "next";
import { CampaignCard } from "@/components/campaign-card";
import { photos, PhotoBand } from "@/components/campaign-photos";
import { Icon, type IconName } from "@/components/icons";
import { ButtonLink, display, label, PageHeader, prose, SectionHead, wrap } from "@/components/ui";
import { listCampaigns, listExamples } from "@/lib/data";

export const metadata: Metadata = { title: "Campaigns" };

const checks: { icon: IconName; title: string; body: string }[] = [
  { icon: "checks", title: "IRS status", body: "A registered 501(c)(3) or 501(c)(4) in good standing." },
  { icon: "scale", title: "State registration", body: "Registered to raise money in the states that require it." },
  { icon: "build", title: "A clear plan", body: "Who does the work, what it costs and when it happens." },
  { icon: "agree", title: "Signed and public", body: "Terms agreed in writing. Budget and milestones published." },
];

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
          <div className="border-t border-ink pt-10">
            <p className={label}>Coming soon</p>
            <h3 className={`${display} mt-3 text-4xl sm:text-5xl`}>Four checks before launch.</h3>
            <p className={`${prose} mt-4 max-w-2xl`}>
              We&rsquo;re vetting the first organizations now. A campaign appears here only when all
              four are done.
            </p>
            <ol className="mt-10 grid gap-px border-2 border-ink bg-ink sm:grid-cols-2 lg:grid-cols-4">
              {checks.map((c, i) => (
                <li key={c.title} className="flex flex-col gap-4 bg-paper p-6">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center bg-ink text-paper">
                    <Icon name={c.icon} />
                  </span>
                  <div>
                    <p className={`${label} text-muted`}>Check 0{i + 1}</p>
                    <h4 className="mt-1 text-xl font-semibold">{c.title}</h4>
                    <p className="mt-1 text-[16px] leading-[1.5]">{c.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-6 flex flex-col gap-6 bg-ink p-6 text-paper sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <div className="flex items-center gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center bg-signal text-paper">
                  <Icon name="megaphone" />
                </span>
                <p className="text-xl font-semibold">Run a nonprofit with a cause to fund?</p>
              </div>
              <ButtonLink href="/start" variant="solid-light">
                Apply to run a campaign
              </ButtonLink>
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
