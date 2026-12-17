import type { Metadata } from "next";
import { Suspense } from "react";
import { SignInForm } from "@/components/sign-in-form";
import { Notice, PageHeader, wrap } from "@/components/ui";
import { databaseConnected } from "@/lib/config";

export const metadata: Metadata = { title: "Reviewer sign-in" };

export default function SignInPage({ searchParams }: PageProps<"/admin/sign-in">) {
  return (
    <main id="main" className="flex-1">
      <PageHeader eyebrow="Reviewers" title="Sign in." />
      <section className={`${wrap} max-w-2xl space-y-6 pb-24`}>
        <Suspense>
          <LinkProblem searchParams={searchParams} />
        </Suspense>
        {databaseConnected() ? (
          <SignInForm />
        ) : (
          <Notice title="Preview mode">
            <p>Sign-in works once the database is linked. Until then the dashboard shows example figures.</p>
          </Notice>
        )}
      </section>
    </main>
  );
}

async function LinkProblem({ searchParams }: { searchParams: PageProps<"/admin/sign-in">["searchParams"] }) {
  const sp = await searchParams;
  if (sp.error !== "link") return null;
  return (
    <Notice title="That link didn’t work">
      <p>Sign-in links work once, for one hour, on the device that asked for them. Ask for a new one below.</p>
    </Notice>
  );
}
