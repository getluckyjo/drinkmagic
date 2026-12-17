import type { Metadata } from "next";
import { DocSections, DraftNotice } from "@/components/doc-page";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Privacy" };

const sections = [
  {
    title: "The short version",
    body: (
      <p>
        Backing a cause says something about you, so we treat it carefully. We collect only what we
        need to count your pledge and keep you informed, we never sell it, and we never make who
        backed what public. Only totals are public.
      </p>
    ),
  },
  {
    title: "What we collect",
    body: (
      <ul>
        <li>When you pledge: your email, state, optional first name, the amount, and the exact words you agreed to, with the time.</li>
        <li>When an organization applies: its details and the contact person&rsquo;s name, role, email and phone.</li>
        <li>A log of the emails we send you, to keep to our limits and prove what we sent.</li>
        <li>No advertising cookies or trackers. The spam check (Cloudflare Turnstile) runs on forms only.</li>
      </ul>
    ),
  },
  {
    title: "Who sees it",
    body: (
      <ul>
        <li>LOBY.</li>
        <li>The nonprofit running the campaign, only if you tick the box to share your name and email.</li>
        <li>
          The services that run LOBY for us, under contract and only to do that: Supabase (database,
          US), Vercel (hosting), Resend (email) and Cloudflare (spam checks). From launch, Stripe
          processes gifts on the nonprofit&rsquo;s account.
        </li>
        <li>Authorities, only if the law requires it.</li>
      </ul>
    ),
  },
  {
    title: "How long we keep it",
    body: (
      <ul>
        <li>Unconfirmed pledges: deleted after 30 days.</li>
        <li>Confirmed pledges: until three years after the campaign ends, for the public record of totals.</li>
        <li>Applications: two years, or as long as the campaign runs.</li>
      </ul>
    ),
  },
  {
    title: "Your choices",
    body: (
      <ul>
        <li>
          Stop a campaign&rsquo;s updates, stop the monthly ledger, cancel a pledge or unsubscribe from
          everything: use the link at the bottom of any email from us.
        </li>
        <li>See what we hold about you, or ask us to delete it: reply to any email from us.</li>
        <li>We reply within 30 days.</li>
      </ul>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <main id="main" className="flex-1">
      <PageHeader eyebrow="Privacy" title="Your support is yours.">
        <DraftNotice>For legal review before launch. Not yet in force.</DraftNotice>
      </PageHeader>
      <DocSections sections={sections} />
    </main>
  );
}
