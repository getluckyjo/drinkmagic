import type { Metadata } from "next";
import Link from "next/link";
import { ApplicationForm } from "@/components/application-form";
import { photos, PhotoBand } from "@/components/campaign-photos";
import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/icons";
import { display, label, PageHeader, wrap } from "@/components/ui";

export const metadata: Metadata = { title: "Run a campaign" };

const steps: ReadonlyArray<{ icon: IconName; title: string; body: string }> = [
  { icon: "apply", title: "Apply", body: "Ten minutes. Who you are and the change you want." },
  { icon: "checks", title: "Checks", body: "IRS status, state registration and good standing. Usually 5 business days." },
  { icon: "call", title: "Call", body: "Thirty minutes to shape the plan and check it fits our rules." },
  { icon: "build", title: "Build", body: "We write the page with you. You approve every word." },
  { icon: "agree", title: "Agree", body: "A short agreement on fees, money, donor data and reporting." },
  { icon: "launch", title: "Launch", body: "Pledges in the beta. Gifts to your own Stripe account from January." },
];

const gets: ReadonlyArray<{ icon: IconName; title: string; body: ReactNode }> = [
  { icon: "page", title: "A page people trust", body: "Budget, milestones and reports, all in public." },
  { icon: "wallet", title: "Money straight to you", body: "Gifts land in your own Stripe account. LOBY never holds them." },
  { icon: "megaphone", title: "Backers who listen", body: "People who want your updates, and the tools to send them." },
  { icon: "percent", title: "One clear fee", body: "5% on the first $50k, 3% to $250k, 1% above. Nothing else." },
];

const asks: ReadonlyArray<{ icon: IconName; title: string; body: ReactNode }> = [
  { icon: "calendar", title: "Report every month", body: "An update monthly, and a report on each milestone." },
  { icon: "receipt", title: "Show the spending", body: "Spending against the budget, with receipts we can sample." },
  { icon: "ban", title: "Stay non-partisan", body: "No candidates, parties or ballot measures. No promised outcomes." },
  {
    icon: "scale",
    title: "Stay within the law",
    body: (
      <>
        501(c)(3)s keep lobbying within their legal limits.{" "}
        <Link href="/rules" className="underline underline-offset-4">
          Read the rules
        </Link>
        .
      </>
    ),
  },
];

function Points({
  heading,
  id,
  items,
  dark,
}: {
  heading: string;
  id: string;
  items: ReadonlyArray<{ icon: IconName; title: string; body: ReactNode }>;
  dark?: boolean;
}) {
  return (
    <div className={`border-2 border-ink p-6 sm:p-8 ${dark ? "bg-ink text-paper" : "bg-white"}`}>
      <h3 id={id} className={`${display} text-3xl sm:text-4xl`}>
        {heading}
      </h3>
      <ul aria-labelledby={id} className="mt-6 grid gap-6 sm:grid-cols-2">
        {items.map((it) => (
          <li key={it.title} className="flex gap-4">
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center border-2 ${dark ? "border-paper" : "border-ink"}`}
            >
              <Icon name={it.icon} />
            </span>
            <div>
              <p className="font-semibold leading-snug">{it.title}</p>
              <p className="mt-1 text-[15px] leading-[1.5] opacity-90">{it.body}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function StartPage() {
  return (
    <main id="main" className="flex-1">
      <PageHeader
        eyebrow="For nonprofits"
        title="Run a campaign on LOBY."
        intro="For registered 501(c)(3)s and 501(c)(4)s with lawful advocacy that needs funding: research, legal work, public awareness and professional lobbying. Any cause, from either side."
      />

      <section className={`${wrap} pb-16`} aria-labelledby="process-heading">
        <p className={label}>How it works</p>
        <h2 id="process-heading" className={`${display} mt-3 text-4xl sm:text-5xl`}>
          Six steps to launch.
        </h2>
        <ol className="mt-10 grid gap-px border-2 border-ink bg-ink sm:grid-cols-2 lg:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="flex gap-4 bg-paper p-6">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center bg-ink text-paper">
                <Icon name={s.icon} />
              </span>
              <div>
                <p className={`${label} text-muted`}>Step 0{i + 1}</p>
                <h3 className="mt-1 text-xl font-semibold">{s.title}</h3>
                <p className="mt-1 text-[16px] leading-[1.5]">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <Points heading="What you get." id="get-heading" items={gets} />
          <Points heading="What we ask." id="ask-heading" items={asks} dark />
        </div>
      </section>

      <div className="mb-16">
        <PhotoBand photo={photos.bubbles} id="supporters-heading" eyebrow="Your supporters" title="Give your supporters a way in.">
          <p>People already care about your cause. LOBY turns that care into funded, accountable advocacy.</p>
        </PhotoBand>
      </div>

      <section className={`${wrap} pb-24`} aria-labelledby="apply-heading">
        <h2 id="apply-heading" className="font-display text-5xl font-extrabold uppercase leading-[0.9]">
          Apply.
        </h2>
        <div className="mt-8">
          <ApplicationForm />
        </div>
      </section>
    </main>
  );
}
