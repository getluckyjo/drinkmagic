import type { Metadata } from "next";
import Link from "next/link";
import { photos, PhotoBand } from "@/components/campaign-photos";
import { Icon } from "@/components/icons";
import { StepTiles, type Tile } from "@/components/step-tiles";
import { ButtonLink, label, PageHeader, SectionHead, wrap } from "@/components/ui";

export const metadata: Metadata = { title: "How it works" };

const backer: ReadonlyArray<Tile> = [
  { icon: "search", title: "Find a campaign", body: "Each names the change it wants, who runs it, what it costs and when." },
  { icon: "heart", title: "Pledge", body: "Choose an amount. In the beta, a pledge is a promise, not a payment." },
  { icon: "mail", title: "Confirm", body: "Click the link we email you. Only confirmed pledges count." },
  { icon: "eye", title: "Follow", body: "Monthly updates, milestone reports and every dollar spent." },
  { icon: "gift", title: "Give", body: "When gifts open in January, we email you once. Give, or don’t." },
  { icon: "receipt", title: "See it through", body: "A final report on every dollar within 60 days of the end." },
];

const money: ReadonlyArray<Tile> = [
  { icon: "pause", title: "Now: no money moves", body: "In the beta you pledge and confirm. Your pledge counts in the public total." },
  { icon: "wallet", title: "January: straight to them", body: "You give on the campaign page, into the nonprofit’s own Stripe account. LOBY never holds it." },
  { icon: "percent", title: "One clear fee", body: "5% on the first $50k, 3% to $250k, 1% above. Card costs at cost. No tips." },
  {
    icon: "receipt",
    title: "Receipt in 5 business days",
    body: "In the nonprofit’s name. 501(c)(3) gifts are tax-deductible as the law allows; 501(c)(4) gifts are not.",
  },
  { icon: "chart", title: "Under or over goal", body: "Short: the budget is funded in its published order. Over: stretch lines, then it closes." },
  { icon: "refund", title: "Refunds", body: "If a gift is refunded, LOBY refunds its fee too." },
];

export default function HowItWorks() {
  return (
    <main id="main" className="flex-1">
      <PageHeader
        eyebrow="How it works"
        title="Pledge. Follow. Give."
        intro="What happens from your first pledge to the final report, and exactly how the money moves."
      />

      <section className={`${wrap} pb-16`} aria-labelledby="backer-heading">
        <SectionHead id="backer-heading" eyebrow="For backers" title="Six steps, start to finish." />
        <StepTiles items={backer} />
      </section>

      <section className="bg-ink text-paper" aria-labelledby="money-heading">
        <div className={`${wrap} py-16`}>
          <p className={label}>How money moves</p>
          <h2 id="money-heading" className="font-display mt-3 text-4xl font-extrabold uppercase leading-[0.9] sm:text-5xl">
            Straight to the nonprofit.
          </h2>
          <span aria-hidden="true" className="mt-6 block h-1.5 w-16 bg-signal" />
          <StepTiles items={money} dark numbered={false} />
        </div>
      </section>

      <section className={`${wrap} py-16`}>
        <div className="grid gap-px border-2 border-ink bg-ink md:grid-cols-2">
          <div className="flex flex-col gap-6 bg-paper p-6 sm:p-8">
            <span className="flex h-12 w-12 items-center justify-center bg-ink text-paper">
              <Icon name="mail" />
            </span>
            <div>
              <h2 className="text-2xl font-semibold">What you’ll hear, and the lines we don’t cross</h2>
              <p className="mt-2 text-[16px] leading-[1.5]">
                Every email we send, how often, and what LOBY will never do.
              </p>
            </div>
            <p className="mt-auto">
              <Link href="/promises" className="font-semibold underline underline-offset-4">
                Read our promises
              </Link>
            </p>
          </div>
          <div className="flex flex-col gap-6 bg-ink p-6 text-paper sm:p-8">
            <span className="flex h-12 w-12 items-center justify-center bg-signal text-paper">
              <Icon name="megaphone" />
            </span>
            <div>
              <h2 className="text-2xl font-semibold">Run a nonprofit?</h2>
              <p className="mt-2 text-[16px] leading-[1.5]">
                Six steps from application to launch, and what we ask in return.
              </p>
            </div>
            <p className="mt-auto">
              <ButtonLink href="/start" variant="solid-light">
                Run a campaign
              </ButtonLink>
            </p>
          </div>
        </div>
      </section>

      <PhotoBand photo={photos.embrace} id="together-heading" eyebrow="Together" title="Nobody does this alone.">
        <p>Pool what you can with people who care about the same thing, and watch every dollar at work.</p>
      </PhotoBand>
    </main>
  );
}
