import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { signOut } from "@/app/actions/admin";
import { StatusSelect } from "@/components/status-select";
import { display, label, Progress, prose, wrap } from "@/components/ui";
import { currentReviewer } from "@/lib/admin-auth";
import { databaseConnected } from "@/lib/config";
import { getDashboard, GATE_TARGETS, type ApplicationRow, type Dashboard } from "@/lib/data/admin";
import { date, money, NONPROFIT_LABEL, STATUS_LABEL } from "@/lib/format";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false, follow: false } };

const OPEN = ["new", "in_review", "call_booked"];
const FILTERS = [
  ["open", "To review", (a: ApplicationRow) => OPEN.includes(a.status)],
  ["approved", "Approved", (a: ApplicationRow) => a.status === "approved"],
  ["closed", "Closed", (a: ApplicationRow) => a.status === "declined" || a.status === "withdrawn"],
  ["all", "All", () => true],
] as const;

const ADVOCACY: Record<string, string> = {
  in_house: "Their own staff",
  registered_lobbyist: "A registered lobbyist they hire",
  firm: "A public affairs or lobbying firm",
  not_yet: "Not decided yet",
};
const CAMPAIGN_STATUS: Record<string, string> = { ...STATUS_LABEL, draft: "Draft", in_review: "In review" };
const LEVEL: Record<string, string> = { federal: "Federal", state: "State", local: "Local" };

const n = (v: number) => v.toLocaleString("en-US");
const time = (iso: string) =>
  new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: "UTC", timeZoneName: "short" }).format(
    new Date(iso),
  );

export default function AdminPage({ searchParams }: PageProps<"/admin">) {
  return (
    <main id="main" className="flex-1">
      <Suspense fallback={<p className={`${wrap} ${prose} py-16`}>Loading the dashboard…</p>}>
        <AdminContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function AdminContent({ searchParams }: { searchParams: PageProps<"/admin">["searchParams"] }) {
  // Always render per request: these figures are private and change by the minute.
  await connection();
  let who: string | null = null;
  if (databaseConnected()) {
    who = await currentReviewer();
    if (!who) redirect("/admin/sign-in");
  }
  const [d, sp] = await Promise.all([getDashboard(), searchParams]);
  const show = typeof sp.show === "string" && FILTERS.some(([k]) => k === sp.show) ? sp.show : "open";

  return (
    <>
      <header className={`${wrap} pt-8 pb-8 sm:pt-10`}>
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 border-b-2 border-ink pb-6">
          <div>
            <p className={label}>Reviewers</p>
            <h1 className={`${display} mt-2 text-5xl sm:text-6xl`}>Dashboard</h1>
          </div>
          <div className={`${label} flex flex-col items-start gap-2 text-muted sm:items-end`}>
            <p>
              Updated {time(d.loadedAt)} ·{" "}
              <Link href={`/admin?show=${show}`} prefetch={false} className="underline underline-offset-4 hover:text-ink">
                Refresh
              </Link>
            </p>
            {who && (
              <form action={signOut} className="flex flex-wrap items-center gap-2">
                <span className="normal-case tracking-normal">{who}</span>·
                <button type="submit" className="uppercase underline underline-offset-4 hover:text-ink">Sign out</button>
              </form>
            )}
          </div>
        </div>
        {d.isExample && (
          <p className="mt-4 border-l-4 border-signal bg-white px-4 py-3 text-[15px]">
            <strong>Preview.</strong> The database isn&rsquo;t linked here, so these figures are invented to show the layout.
          </p>
        )}
      </header>

      <Gates d={d} />
      <Applications d={d} show={show} />
      <Campaigns d={d} />
    </>
  );
}

function Gate({ name, value, target, shown, togo, note }: {
  name: string;
  value: number;
  target: number;
  shown: [string, string];
  togo: string;
  note: string;
}) {
  const met = value >= target;
  const pct = Math.min(100, Math.floor((value / target) * 100));
  return (
    <div className="flex flex-col border-2 border-ink bg-white p-5">
      <p className={`${label} flex items-center justify-between gap-2`}>
        <span>{name}</span>
        <span className={met ? "bg-ink px-2 py-0.5 text-paper" : "border border-ink px-2 py-0.5"}>
          {met ? "Met" : `${pct}%`}
        </span>
      </p>
      <p className="mt-4 font-display text-5xl font-extrabold leading-none sm:text-6xl">{shown[0]}</p>
      <p className="mt-2 font-mono text-sm text-muted">
        of {shown[1]}
        {!met && <> · {togo} to go</>}
      </p>
      <div className="mt-4">
        <Progress value={value} max={target} label={`${name}: ${shown[0]} of ${shown[1]}`} />
      </div>
      <p className="mt-4 text-sm leading-snug text-muted">{note}</p>
    </div>
  );
}

function Gates({ d }: { d: Dashboard }) {
  const g = d.gates;
  const t = GATE_TARGETS;
  const met = [g.confirmedBackers >= t.backers, g.pledgedCents >= t.pledgedCents, g.applyingOrgs >= t.orgs].filter(Boolean).length;
  return (
    <section className={`${wrap} pb-14`} aria-labelledby="gates">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="gates" className={`${display} text-3xl`}>Beta gates</h2>
        <p className={`${label} text-muted`}>{met} of 3 met · gifts switch on at 3</p>
      </div>
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <Gate
          name="Confirmed backers"
          value={g.confirmedBackers}
          target={t.backers}
          shown={[n(g.confirmedBackers), n(t.backers)]}
          togo={n(Math.max(0, t.backers - g.confirmedBackers))}
          note={`${n(g.confirmedBackers7d)} new this week. ${n(g.newsSubscribers)} get the monthly ledger email.`}
        />
        <Gate
          name="Pledged"
          value={g.pledgedCents}
          target={t.pledgedCents}
          shown={[money(g.pledgedCents), money(t.pledgedCents)]}
          togo={money(Math.max(0, t.pledgedCents - g.pledgedCents))}
          note={`${n(g.confirmedPledges)} confirmed pledges. ${n(g.unconfirmedPledges)} waiting for the backer to confirm by email.`}
        />
        <Gate
          name="Organizations applying"
          value={g.applyingOrgs}
          target={t.orgs}
          shown={[n(g.applyingOrgs), n(t.orgs)]}
          togo={n(Math.max(0, t.orgs - g.applyingOrgs))}
          note={`Counted once per EIN, leaving out declined and withdrawn. ${n(g.applications)} applications in all.`}
        />
      </div>
    </section>
  );
}

function Applications({ d, show }: { d: Dashboard; show: string }) {
  const counts = Object.fromEntries(FILTERS.map(([k, , f]) => [k, d.applications.filter(f).length]));
  const list = d.applications.filter(FILTERS.find(([k]) => k === show)![2]);
  return (
    <section className={`${wrap} pb-14`} aria-labelledby="applications">
      <h2 id="applications" className={`${display} text-3xl`}>Applications</h2>
      <nav aria-label="Filter applications" className="mt-4 flex flex-wrap gap-2">
        {FILTERS.map(([k, text]) => (
          <Link
            key={k}
            href={`/admin?show=${k}`}
            scroll={false}
            prefetch={false}
            aria-current={show === k ? "page" : undefined}
            className={`${label} shrink-0 border-2 border-ink px-3 py-2 ${show === k ? "bg-ink text-paper" : "hover:bg-white"}`}
          >
            {text} <span className="opacity-70">{counts[k]}</span>
          </Link>
        ))}
      </nav>

      {list.length === 0 ? (
        <p className={`${prose} mt-6 text-muted`}>
          {d.applications.length === 0 ? "No applications yet. They appear here as soon as one is sent from the Start page." : "Nothing here."}
        </p>
      ) : (
        <ul className="mt-6 grid gap-4">
          {list.map((a) => (
            <li key={a.id}>
              <ApplicationCard a={a} disabled={d.isExample} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function ApplicationCard({ a, disabled }: { a: ApplicationRow; disabled: boolean }) {
  const fresh = a.status === "new";
  return (
    <article className={`border-2 bg-white p-5 ${fresh ? "border-signal" : "border-ink"}`}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className={`${label} text-muted`}>
            {fresh && <span className="mr-2 bg-signal px-1.5 py-0.5 text-ink">New</span>}
            {date(a.createdAt)} · {NONPROFIT_LABEL[a.nonprofitType]} · {a.orgState}
          </p>
          <h3 className="mt-2 text-xl font-semibold leading-snug">{a.campaignTitle}</h3>
          <p className="mt-1 text-[15px]">
            {a.legalName} · {LEVEL[a.level] ?? a.level}, {a.jurisdiction} · {money(a.budgetCents)} budget
          </p>
        </div>
        <StatusSelect id={a.id} status={a.status} disabled={disabled} />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[15px]">
        <span>
          {a.contactName}, {a.contactRole}
        </span>
        <a href={`mailto:${a.contactEmail}`} className="font-semibold underline decoration-signal decoration-2 underline-offset-4">
          Email {a.contactName.split(" ")[0]}
        </a>
        {a.contactPhone && (
          <a href={`tel:${a.contactPhone.replace(/[^+\d]/g, "")}`} className="underline underline-offset-4">
            {a.contactPhone}
          </a>
        )}
      </div>

      <details className="group mt-4 border-t border-ink pt-3">
        <summary className={`${label} cursor-pointer list-none select-none`}>
          <span className="inline-block transition-transform group-open:rotate-90" aria-hidden="true">›</span> Full application
        </summary>
        <dl className="mt-4 grid gap-x-8 gap-y-4 text-[15px] sm:grid-cols-2">
          <Item term="The change">{a.theChange}</Item>
          <Item term="Why now">{a.whyNow}</Item>
          <Item term="Timeline">{a.timeline}</Item>
          <Item term="Who will advocate">{ADVOCACY[a.advocacyBy] ?? a.advocacyBy}</Item>
          <Item term="EIN">
            <span className="font-mono">{a.ein}</span>
          </Item>
          <Item term="Website">
            {a.website ? (
              <a href={a.website.startsWith("http") ? a.website : `https://${a.website}`} className="underline underline-offset-4" rel="noreferrer" target="_blank">
                {a.website}
              </a>
            ) : (
              "None given"
            )}
          </Item>
        </dl>
      </details>
    </article>
  );
}

function Item({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className={`${label} text-muted`}>{term}</dt>
      <dd className="mt-1 leading-snug">{children}</dd>
    </div>
  );
}

function Campaigns({ d }: { d: Dashboard }) {
  return (
    <section className={`${wrap} pb-24`} aria-labelledby="campaigns">
      <h2 id="campaigns" className={`${display} text-3xl`}>Campaigns</h2>
      {d.campaigns.length === 0 ? (
        <p className={`${prose} mt-4 text-muted`}>
          No campaigns in the database yet. The two example campaigns on the site aren&rsquo;t counted here.
        </p>
      ) : (
        <ul className="mt-5 grid gap-4 md:grid-cols-2">
          {d.campaigns.map((c) => (
            <li key={c.slug} className="border-2 border-ink bg-white p-5">
              <p className={`${label} text-muted`}>{CAMPAIGN_STATUS[c.status] ?? c.status}</p>
              <p className="mt-2 text-lg font-semibold leading-snug">
                <Link href={`/campaigns/${c.slug}`} className="underline-offset-4 hover:underline">{c.title}</Link>
              </p>
              <p className="text-[15px] text-muted">{c.orgName}</p>
              <p className="mt-3 font-mono text-sm">
                {money(c.raisedCents)} pledged · {n(c.backerCount)} backers
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
