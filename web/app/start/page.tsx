import type { Metadata } from "next";
import Link from "next/link";
import { ApplicationForm } from "@/components/application-form";
import { photos, PhotoBand } from "@/components/campaign-photos";
import { label, PageHeader, prose, wrap } from "@/components/ui";

export const metadata: Metadata = { title: "Run a campaign" };

const steps = [
  ["Apply", "Ten minutes. Tell us who you are and the change you want."],
  ["Checks", "We verify your IRS status, state registration and good standing. Usually within 5 business days."],
  ["Call", "Thirty minutes with us to shape the plan and check it fits our rules."],
  ["Build", "We write the page with you: the change, budget lines, milestones and the people doing the work. You approve every word."],
  ["Agree", "A short written agreement: fees, how money reaches you, donor data, receipts and reporting."],
  ["Launch", "Pledges in the beta. From January, gifts straight to your own Stripe account."],
] as const;

export default function StartPage() {
  return (
    <main id="main" className="flex-1">
      <PageHeader
        eyebrow="For nonprofits"
        title="Run a campaign on LOBY."
        intro="For registered 501(c)(3)s and 501(c)(4)s with lawful advocacy that needs funding: research, legal work, public awareness and professional lobbying. Any cause, from either side."
      />

      <section className={`${wrap} pb-16`} aria-labelledby="process-heading">
        <h2 id="process-heading" className="sr-only">How it works for organizations</h2>
        <ol className="grid border-y border-ink sm:grid-cols-2 lg:grid-cols-3">
          {steps.map(([t, d], i) => (
            <li key={t} className="border-b border-ink py-6 pr-6 sm:[&:nth-last-child(-n+2)]:border-b-0 lg:[&:nth-last-child(-n+3)]:border-b-0">
              <p className={`${label} text-muted`}>0{i + 1}</p>
              <p className="mt-2 text-xl font-semibold">{t}</p>
              <p className="mt-2 text-[16px] leading-[1.5]">{d}</p>
            </li>
          ))}
        </ol>
        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          <div>
            <h2 className={label}>What you get</h2>
            <ul className={`${prose} mt-3 list-disc space-y-2 pl-5`}>
              <li>A campaign page built to be trusted: budget, milestones and reports in public.</li>
              <li>Gifts paid into your own Stripe account. LOBY never holds your money.</li>
              <li>Backers who want to hear from you, and tools to report back to them.</li>
              <li>A clear fee: 5% on the first $50k you raise, 3% to $250k, 1% above. Nothing else.</li>
            </ul>
          </div>
          <div>
            <h2 className={label}>What we ask</h2>
            <ul className={`${prose} mt-3 list-disc space-y-2 pl-5`}>
              <li>An update at least monthly, and a report on each milestone.</li>
              <li>Spending reported against the budget, with receipts we can sample.</li>
              <li>No candidates, parties or ballot measures. No promises of outcomes.</li>
              <li>
                For 501(c)(3)s: lobbying kept within your legal limits.{" "}
                <Link href="/rules" className="underline underline-offset-4">Read the rules</Link>.
              </li>
            </ul>
          </div>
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
