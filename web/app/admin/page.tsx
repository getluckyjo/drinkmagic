import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { signOut } from "@/app/actions/admin";
import { label, Notice, PageHeader, Progress, prose, SectionHead, wrap } from "@/components/ui";
import { currentReviewer } from "@/lib/admin-auth";
import { databaseConnected } from "@/lib/config";
import { getDashboard, GATE_TARGETS, type Dashboard } from "@/lib/data/admin";
import { date, money, NONPROFIT_LABEL } from "@/lib/format";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false, follow: false } };

const APP_STATUS: Record<string, string> = {
  new: "New",
  in_review: "In review",
  call_booked: "Call booked",
  approved: "Approved",
  declined: "Declined",
  withdrawn: "Withdrawn",
};

export default function AdminPage() {
  return (
    <main id="main" className="flex-1">
      <Suspense fallback={<p className={`${wrap} ${prose} py-16`}>Loading the dashboard…</p>}>
        <AdminContent />
      </Suspense>
    </main>
  );
}

async function AdminContent() {
  // Always render per request: these figures are private and change by the minute.
  await connection();
  let who: string | null = null;
  if (databaseConnected()) {
    who = await currentReviewer();
    if (!who) redirect("/admin/sign-in");
  }
  const d = await getDashboard();

  return (
    <>
      <PageHeader
        eyebrow="Reviewers"
        title="The beta gates."
        intro="Real payments are worth switching on once all three gates are met. Pledges count only once the backer confirms by email, and stop counting if they cancel."
      >
        <div className={`${label} mt-6 flex flex-wrap items-center gap-4 text-muted`}>
          {who ? (
            <>
              <span>Signed in as {who}</span>
              <form action={signOut}>
                <button type="submit" className="underline underline-offset-4 hover:text-ink">Sign out</button>
              </form>
            </>
          ) : null}
        </div>
      </PageHeader>

      {d.isExample && (
        <div className={`${wrap} pb-10`}>
          <Notice title="Preview: example figures">
            <p>The database isn&rsquo;t linked yet, so these numbers are invented to show the layout.</p>
          </Notice>
        </div>
      )}

      <Gates d={d} />
      <Applications d={d} />
      <Campaigns d={d} />
    </>
  );
}

function Gate({ name, value, target, shown, note }: {
  name: string;
  value: number;
  target: number;
  shown: [string, string];
  note: string;
}) {
  const met = value >= target;
  return (
    <div className="border-t-2 border-ink pt-5">
      <p className={`${label} flex items-center justify-between`}>
        <span>{name}</span>
        {met && <span className="border-2 border-signal px-2 py-0.5">Met</span>}
      </p>
      <p className="mt-3 font-display text-6xl font-extrabold leading-none">{shown[0]}</p>
      <p className="mt-2 font-mono text-sm text-muted">of {shown[1]}</p>
      <div className="mt-4">
        <Progress value={value} max={target} label={`${name}: ${shown[0]} of ${shown[1]}`} />
      </div>
      <p className="mt-3 text-sm text-muted">{note}</p>
    </div>
  );
}

function Gates({ d }: { d: Dashboard }) {
  const g = d.gates;
  const n = (v: number) => v.toLocaleString("en-US");
  return (
    <section className={`${wrap} pb-16`} aria-labelledby="gates">
      <h2 id="gates" className="sr-only">Gates</h2>
      <div className="grid gap-10 md:grid-cols-3">
        <Gate
          name="Confirmed backers"
          value={g.confirmedBackers}
          target={GATE_TARGETS.backers}
          shown={[n(g.confirmedBackers), n(GATE_TARGETS.backers)]}
          note={`${n(g.confirmedBackers7d)} new in the last 7 days. ${n(g.newsSubscribers)} get the monthly ledger email.`}
        />
        <Gate
          name="Pledged"
          value={g.pledgedCents}
          target={GATE_TARGETS.pledgedCents}
          shown={[money(g.pledgedCents), money(GATE_TARGETS.pledgedCents)]}
          note={`${n(g.confirmedPledges)} confirmed pledges. ${n(g.unconfirmedPledges)} still waiting for the backer to confirm.`}
        />
        <Gate
          name="Organizations applying"
          value={g.applyingOrgs}
          target={GATE_TARGETS.orgs}
          shown={[n(g.applyingOrgs), n(GATE_TARGETS.orgs)]}
          note={`Counted by EIN, leaving out declined and withdrawn. ${n(g.applications)} applications in all.`}
        />
      </div>
    </section>
  );
}

function Applications({ d }: { d: Dashboard }) {
  return (
    <section className={`${wrap} pb-16`}>
      <SectionHead eyebrow="Applications" title="Who wants to run a campaign." />
      {d.applications.length === 0 ? (
        <p className={`${prose} mt-6`}>No applications yet.</p>
      ) : (
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <caption className="sr-only">Latest 50 applications, newest first</caption>
            <thead>
              <tr className={`${label} text-muted`}>
                <th scope="col" className="pb-3 pr-4 font-medium">Received</th>
                <th scope="col" className="pb-3 pr-4 font-medium">Organization</th>
                <th scope="col" className="pb-3 pr-4 font-medium">Campaign</th>
                <th scope="col" className="pb-3 pr-4 font-medium">Contact</th>
                <th scope="col" className="pb-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {d.applications.map((a) => (
                <tr key={a.id} className="border-t border-ink align-top">
                  <td className="py-4 pr-4 font-mono text-sm whitespace-nowrap">{date(a.createdAt)}</td>
                  <th scope="row" className="py-4 pr-4 font-semibold">
                    {a.legalName}
                    <span className="block font-mono text-xs font-normal text-muted">
                      {NONPROFIT_LABEL[a.nonprofitType]} · {a.orgState}
                    </span>
                  </th>
                  <td className="py-4 pr-4">{a.campaignTitle}</td>
                  <td className="py-4 pr-4">
                    {a.contactName}
                    <a href={`mailto:${a.contactEmail}`} className="block text-sm underline underline-offset-4">
                      {a.contactEmail}
                    </a>
                  </td>
                  <td className="py-4 font-mono text-sm">{APP_STATUS[a.status] ?? a.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function Campaigns({ d }: { d: Dashboard }) {
  if (d.isExample) return null;
  return (
    <section className={`${wrap} pb-24`}>
      <SectionHead eyebrow="Campaigns" title="Every campaign, drafts included." />
      {d.campaigns.length === 0 ? (
        <p className={`${prose} mt-6`}>No campaigns in the database yet. The example campaigns aren&rsquo;t counted.</p>
      ) : (
        <ul className="mt-8">
          {d.campaigns.map((c) => (
            <li key={c.slug} className="grid gap-2 border-t border-ink py-4 sm:grid-cols-12">
              <p className="font-semibold sm:col-span-6">
                {c.title}
                <span className="block text-sm font-normal text-muted">{c.orgName}</span>
              </p>
              <p className="font-mono text-sm sm:col-span-2">{c.status.replace("_", " ")}</p>
              <p className="font-mono text-sm sm:col-span-2">{money(c.raisedCents)}</p>
              <p className="font-mono text-sm sm:col-span-2">{c.backerCount.toLocaleString("en-US")} backers</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
