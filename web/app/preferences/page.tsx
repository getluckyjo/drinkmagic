import type { Metadata } from "next";
import { Suspense } from "react";
import { PreferencesPanel } from "@/components/preferences-panel";
import { Notice, PageHeader, prose, wrap } from "@/components/ui";
import { backerIdFromToken, loadPreferences } from "@/lib/preferences";

export const metadata: Metadata = {
  title: "Your emails",
  // The token is in the address; don't send it to other sites.
  referrer: "no-referrer",
};

export default function PreferencesPage({ searchParams }: PageProps<"/preferences">) {
  return (
    <main id="main" className="flex-1">
      <PageHeader eyebrow="Email preferences" title="Your emails." intro="Choose what we send you, or cancel a pledge." />
      <section className={`${wrap} max-w-3xl pb-24`}>
        <Suspense fallback={<p className={prose}>Checking your link…</p>}>
          <PreferencesContent searchParams={searchParams} />
        </Suspense>
      </section>
    </main>
  );
}

async function PreferencesContent({ searchParams }: { searchParams: PageProps<"/preferences">["searchParams"] }) {
  const sp = await searchParams;
  const token = typeof sp.token === "string" ? sp.token : "";
  const backerId = token ? backerIdFromToken(token) : null;
  const data = backerId ? await loadPreferences(backerId) : null;

  if (!data) {
    return (
      <Notice title="This link isn’t valid">
        <p>
          Use the link at the bottom of any email from us; it opens this page with your settings.
          No email to hand? Reply to any email from LOBY and we&rsquo;ll change things for you.
        </p>
      </Notice>
    );
  }
  return <PreferencesPanel token={token} initial={data} />;
}
