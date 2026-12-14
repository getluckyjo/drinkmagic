import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ConfirmForm } from "@/components/confirm-form";
import { Notice, PageHeader, prose, wrap } from "@/components/ui";
import { findPledgeByToken } from "@/lib/data/pledges";
import { money } from "@/lib/format";

export const metadata: Metadata = {
  title: "Confirm your pledge",
  // The token is in the address; don't send it to other sites.
  referrer: "no-referrer",
};

export default function ConfirmPage({ searchParams }: PageProps<"/pledge/confirm">) {
  return (
    <main id="main" className="flex-1">
      <PageHeader eyebrow="Pledge" title="Confirm your pledge." />
      <section className={`${wrap} max-w-3xl pb-24`}>
        <Suspense fallback={<p className={prose}>Checking your link…</p>}>
          <ConfirmContent searchParams={searchParams} />
        </Suspense>
      </section>
    </main>
  );
}

async function ConfirmContent({ searchParams }: { searchParams: PageProps<"/pledge/confirm">["searchParams"] }) {
  const sp = await searchParams;
  const token = typeof sp.token === "string" ? sp.token : "";
  const pledge = token ? await findPledgeByToken(token) : null;

  if (!pledge) {
    return (
      <Notice title="This link isn’t valid">
        <p>
          It may have been mistyped, or the pledge was cancelled. Go back to the campaign and pledge
          again to get a new link. <Link href="/campaigns" className="underline underline-offset-4">See the campaigns</Link>.
        </p>
      </Notice>
    );
  }
  if (pledge.confirmed) {
    return (
      <Notice title="Already confirmed">
        <p>
          Your {money(pledge.amountCents)} pledge to &ldquo;{pledge.campaignTitle}&rdquo; already counts.
          Nothing more to do.
        </p>
      </Notice>
    );
  }
  if (pledge.expired) {
    return (
      <Notice title="This link has expired">
        <p>Links work for 7 days. Pledge again on the campaign page to get a new one.</p>
      </Notice>
    );
  }
  return (
    <div className="space-y-6">
      <p className={`${prose} text-lg`}>
        You&rsquo;re confirming a <strong>{money(pledge.amountCents)}</strong> pledge to &ldquo;
        {pledge.campaignTitle}&rdquo;, run by {pledge.orgName}. It is not a payment.
      </p>
      <ConfirmForm token={token} />
    </div>
  );
}
