import Link from "next/link";
import { CampaignCard } from "@/components/campaign-card";
import { photos, PhotoBand } from "@/components/campaign-photos";
import { HeroVideo } from "@/components/hero-video";
import { ButtonLink, display, label, prose, SectionHead, wrap } from "@/components/ui";
import { getPlatformTotals, listCampaigns, listExamples } from "@/lib/data";
import { money } from "@/lib/format";

const steps = [
  {
    tag: "01 / Choose",
    title: "Pick a campaign.",
    body: "Every campaign has a named goal, a public budget and milestones, and is run by a registered US nonprofit.",
  },
  {
    tag: "02 / Pool",
    title: "Fund it together.",
    body: "Small amounts from many people pay for research, legal expertise, public awareness and professional advocacy.",
  },
  {
    tag: "03 / Verify",
    title: "Follow the money.",
    body: "Gifts go straight to the nonprofit, which reports against each milestone in public. LOBY never holds the money, and publishes its own books.",
  },
];

const models = [
  { model: "Petitions", example: "Change.org", line: "Sign a petition." },
  { model: "Personal crowdfunding", example: "GoFundMe", line: "Help a person." },
  { model: "Candidate fundraising", example: "ActBlue / WinRed", line: "Fund a candidate." },
];

export default async function Home() {
  const [campaigns, totals] = await Promise.all([listCampaigns(), getPlatformTotals()]);
  const open = campaigns.filter((c) => c.status === "live");
  const featured = open.length ? open.slice(0, 3) : listExamples();

  return (
    <main id="main" className="flex-1">
      {/* Hero */}
      <section className="relative isolate border-b border-paper/20 bg-ink text-paper">
        <HeroVideo />
        <div className={`${wrap} grid gap-12 pt-14 pb-20 sm:pt-20 sm:pb-24 lg:grid-cols-12 lg:gap-8`}>
          <div className="lg:col-span-7">
            <p className={label}>Influence is not just for the powerful.</p>
            <h1 className={`${display} mt-6 text-[clamp(64px,10vw,150px)] leading-[0.84] tracking-[-0.03em]`}>
              Now you can
              <br />
              make a
              <br />
              change.
            </h1>
            <p className="mt-8 max-w-xl text-lg leading-[1.55] sm:text-[19px]">
              Pool small contributions to fund professional, lawful advocacy for the issues you believe
              in. See where the money goes.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/campaigns" variant="solid-light">
                See the campaigns <span aria-hidden="true">→</span>
              </ButtonLink>
              <ButtonLink href="/how-it-works" variant="outline-light">
                How it works
              </ButtonLink>
            </div>
          </div>

          <aside
            aria-label="The LOBY manifesto"
            className="self-center border-2 border-paper p-6 lg:col-span-5 lg:-rotate-2"
          >
            <p className={label}>LOBY / Lobbying for the people</p>
            <ul className={`${display} mt-4 text-[clamp(40px,5vw,64px)]`}>
              <li className="border-t border-paper py-4">Your money.</li>
              <li className="border-t border-paper py-4">Your cause.</li>
              <li className="flex items-center justify-between gap-4 border-t border-paper py-4">
                Your voice.
                <span aria-hidden="true" className="h-4 w-12 shrink-0 bg-signal" />
              </li>
            </ul>
            <p className={`${label} border-t border-paper pt-4`}>
              {totals && totals.confirmedBackers > 0
                ? `${totals.confirmedBackers.toLocaleString("en-US")} backers · ${money(totals.pledgedCents)} pledged`
                : "Collective power. Public accountability."}
            </p>
          </aside>
        </div>
      </section>

      {/* Strip */}
      <div className="bg-ink text-paper">
        <div className={`${wrap} py-8`}>
          <span aria-hidden="true" className="mb-4 block h-1.5 w-16 bg-signal" />
          <p className={`${display} text-[clamp(36px,5.5vw,72px)]`}>Don&rsquo;t just sign. Fund the change.</p>
        </div>
      </div>

      {/* Photo */}
      <PhotoBand photo={photos.signs} id="dream-heading" eyebrow="We have a dream" title="Ordinary people, out loud.">
        <p>
          Change starts with people who care enough to show up. LOBY lets them pay for the
          professionals who carry that message into the rooms where decisions are made.
        </p>
      </PhotoBand>

      {/* Campaigns */}
      <section className={`${wrap} pt-16 sm:pt-24`} aria-labelledby="campaigns-heading">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className={label}>{open.length ? "Open now" : "What a campaign looks like"}</p>
            <h2 id="campaigns-heading" className={`${display} mt-3 text-4xl sm:text-5xl`}>
              {open.length ? "Campaigns." : "The first campaigns are being vetted."}
            </h2>
            {!open.length && (
              <p className={`${prose} mt-4 max-w-2xl`}>
                Until they open, here are two examples, at two stages of a campaign&rsquo;s life. The
                organizations and figures are invented.
              </p>
            )}
          </div>
          <Link href="/campaigns" className={`${label} underline underline-offset-4`}>
            All campaigns
          </Link>
        </div>
        <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featured.map((c) => (
            <li key={c.slug}>
              <CampaignCard c={c} />
            </li>
          ))}
          {!open.length && (
            <li className="flex flex-col justify-between border-2 border-dashed border-ink p-6">
              <div>
                <p className={label}>For nonprofits</p>
                <p className={`${display} mt-4 text-3xl`}>Run the first campaigns.</p>
                <p className="mt-3 text-[16px] leading-[1.5]">
                  Registered 501(c)(3)s and 501(c)(4)s with lawful advocacy that needs funding: apply
                  for the beta.
                </p>
              </div>
              <div className="mt-6">
                <ButtonLink href="/start">Apply to run a campaign</ButtonLink>
              </div>
            </li>
          )}
        </ul>
      </section>

      {/* How it works */}
      <section className={`${wrap} pt-16 sm:pt-24`}>
        <SectionHead eyebrow="How it works" title="Three steps. No mystery." />
        <ol className="mt-10 grid border-y border-ink md:grid-cols-3">
          {steps.map((s) => (
            <li
              key={s.tag}
              className="border-b border-ink py-8 last:border-b-0 md:border-b-0 md:border-r md:px-8 md:first:pl-0 md:last:border-r-0 md:last:pr-0"
            >
              <p className={`${label} text-muted`}>{s.tag}</p>
              <h3 className={`${display} mt-3 text-4xl`}>{s.title}</h3>
              <p className={`${prose} mt-4`}>{s.body}</p>
            </li>
          ))}
        </ol>
        <p className="mt-6">
          <Link href="/how-it-works" className="font-semibold underline underline-offset-4">
            The full journey, step by step
          </Link>
        </p>
      </section>

      {/* Distinction */}
      <section className={`${wrap} pt-16 sm:pt-24`}>
        <SectionHead eyebrow="The distinction" title="More than a signature." />
        <table className="mt-10 w-full border-collapse text-left">
          <caption className="sr-only">How LOBY differs from other ways to take part</caption>
          <thead>
            <tr className={`${label} text-muted`}>
              <th scope="col" className="pb-3 font-medium">Model</th>
              <th scope="col" className="hidden pb-3 font-medium sm:table-cell">Example</th>
              <th scope="col" className="pb-3 text-right font-medium">What you do</th>
            </tr>
          </thead>
          <tbody className="text-lg sm:text-xl">
            {models.map((m) => (
              <tr key={m.model} className="border-t border-ink">
                <th scope="row" className="py-5 pr-4 font-normal">{m.model}</th>
                <td className={`${label} hidden py-5 pr-4 text-muted sm:table-cell`}>{m.example}</td>
                <td className="py-5 text-right font-semibold">{m.line}</td>
              </tr>
            ))}
            <tr className="bg-ink text-paper">
              <th scope="row" className={`${display} px-5 py-5 text-3xl`}>LOBY</th>
              <td className={`${label} hidden py-5 pr-4 sm:table-cell`}>Registered US nonprofits</td>
              <td className={`${display} px-5 py-5 text-right text-3xl`}>Fund the change.</td>
            </tr>
          </tbody>
        </table>
      </section>

      {/* Photo */}
      <div className="mt-16 sm:mt-24">
        <PhotoBand photo={photos.imagine} id="imagine-heading" eyebrow="Imagine" title="Small gifts. Real pressure.">
          <p>
            A few dollars from many people buys research, legal work and lobbyists: the same tools
            the powerful have always used.
          </p>
        </PhotoBand>
      </div>

      {/* Ledger teaser */}
      <section className={`${wrap} py-16 sm:py-24`}>
        <div className="grid gap-8 border-t border-ink pt-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHead eyebrow="The ledger" title="Every cost, in public." />
          </div>
          <div className="lg:col-span-7">
            <p className={prose}>
              5% on the first $50k a campaign raises, 3% from $50k to $250k, 1% above. Card costs
              passed on at cost. No default tips. Gifts go straight to the nonprofit, and LOBY
              publishes its own books, founder pay included.
            </p>
            <p className="mt-6">
              <Link href="/ledger" className="font-semibold underline underline-offset-4">
                See the fees and LOBY&rsquo;s books
              </Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
