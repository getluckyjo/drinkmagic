import type { Metadata } from "next";
import Link from "next/link";
import { DocSections, DraftNotice } from "@/components/doc-page";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Terms" };

const sections = [
  {
    title: "What LOBY is",
    body: (
      <p>
        LOBY is software that lets registered US nonprofits run advocacy campaigns and lets people
        back them. LOBY is not a charity, does not hold donor money, and does not take sides.
      </p>
    ),
  },
  {
    title: "The beta",
    body: (
      <p>
        During the private beta, you can make pledges. A pledge is not a payment or a gift, and you
        don&rsquo;t owe anything because of it. When gifts open, we&rsquo;ll ask you once whether you want
        to give.
      </p>
    ),
  },
  {
    title: "Gifts, from launch",
    body: (
      <p>
        Gifts are made to the nonprofit named on the campaign page, on its own payment account. Its
        receipt and its tax status apply. LOBY&rsquo;s fee and card processing are shown before you
        give. If a gift is refunded, LOBY refunds its fee.
      </p>
    ),
  },
  {
    title: "Campaigns",
    body: (
      <p>
        Nonprofits are responsible for what their campaigns say and do, and agree to our{" "}
        <Link href="/rules" className="underline underline-offset-4">campaign rules</Link>. LOBY checks
        campaigns before they open and may pause or close any campaign that breaks them.
      </p>
    ),
  },
  {
    title: "Using LOBY fairly",
    body: (
      <p>
        Don&rsquo;t pledge in someone else&rsquo;s name, inflate totals, or interfere with the site. We may
        remove pledges we believe are fake.
      </p>
    ),
  },
  {
    title: "Who we are",
    body: (
      <p>
        LOBY is operated by a US limited liability company. Its legal name, registered address and
        governing law will be set out here before the public launch.
      </p>
    ),
  },
];

export default function TermsPage() {
  return (
    <main id="main" className="flex-1">
      <PageHeader eyebrow="Terms" title="The deal, in plain English.">
        <DraftNotice>For legal review before launch. Not yet in force.</DraftNotice>
      </PageHeader>
      <DocSections sections={sections} />
    </main>
  );
}
