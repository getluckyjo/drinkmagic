import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PledgeForm } from "@/components/pledge-form";
import { display, ExampleBanner, label, Progress, prose, wrap } from "@/components/ui";
import { getCampaign, listCampaigns, listExamples } from "@/lib/data";
import {
  CATEGORY_LABEL,
  DEDUCTIBILITY,
  MILESTONE_LABEL,
  NONPROFIT_LABEL,
  STATUS_LABEL,
  UPDATE_LABEL,
  date,
  money,
  month,
  percent,
} from "@/lib/format";
import type { Campaign } from "@/lib/types";

export async function generateStaticParams() {
  const real = await listCampaigns();
  return [...listExamples(), ...real].map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/campaigns/[slug]">): Promise<Metadata> {
  const c = await getCampaign((await params).slug);
  return c ? { title: c.isExample ? `Example: ${c.title}` : c.title, description: c.ask } : {};
}

export default async function CampaignPage({ params }: PageProps<"/campaigns/[slug]">) {
  const { slug } = await params;
  const c = await getCampaign(slug);
  if (!c) notFound();

  const spentByLine = new Map<string, number>();
  for (const s of c.spend) spentByLine.set(s.budgetLineId, (spentByLine.get(s.budgetLineId) ?? 0) + s.amountCents);
  const totalSpent = c.spend.reduce((t, s) => t + s.amountCents, 0);
  const taking = c.status === "live";

  return (
    <main id="main" className="flex-1">
      {c.isExample && <ExampleBanner />}

      <header className={`${wrap} pt-10 pb-10 sm:pt-14`}>
        <p className={label}>
          <Link href="/campaigns" className="underline underline-offset-4">
            Campaigns
          </Link>{" "}
          / {c.level} / {c.jurisdiction}
        </p>
        <h1 className={`${display} mt-5 max-w-5xl text-[clamp(44px,6.5vw,96px)] leading-[0.86]`}>
          {c.title}
        </h1>
        <p className="mt-6 max-w-3xl text-lg leading-[1.55] sm:text-[21px]">{c.ask}</p>
      </header>

      <div className={`${wrap} grid grid-cols-1 gap-12 pb-20 lg:grid-cols-12 lg:gap-8`}>
        <aside className="lg:order-last lg:col-span-4" aria-label="Funding">
          <div className="space-y-6 lg:sticky lg:top-6">
            <FundingPanel c={c} />
            <OrgPanel c={c} />
          </div>
        </aside>

        <div className="space-y-16 lg:col-span-8">
          <section aria-labelledby="change-heading">
            <p className={label}>The change</p>
            <h2 id="change-heading" className={`${display} mt-3 text-4xl sm:text-5xl`}>
              What this campaign is for.
            </h2>
            <p className={`${prose} mt-6 border-l-4 border-signal pl-5 text-lg sm:text-xl`}>{c.theChange}</p>
            <div className="mt-8 grid gap-8 sm:grid-cols-2">
              <div>
                <h3 className={label}>The case</h3>
                <p className={`${prose} mt-3`}>{c.summary}</p>
              </div>
              <div>
                <h3 className={label}>Why now</h3>
                <p className={`${prose} mt-3`}>{c.whyNow}</p>
              </div>
            </div>
          </section>

          <section aria-labelledby="budget-heading">
            <p className={label}>The budget</p>
            <h2 id="budget-heading" className={`${display} mt-3 text-4xl sm:text-5xl`}>
              Where the money goes.
            </h2>
            <div className="mt-8 overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <caption className="sr-only">Budget lines, amounts and spending so far</caption>
                <thead>
                  <tr className={`${label} text-muted`}>
                    <th scope="col" className="pb-3 font-medium">Line</th>
                    <th scope="col" className="hidden pb-3 font-medium sm:table-cell">Type</th>
                    <th scope="col" className="pb-3 text-right font-medium">Budget</th>
                    <th scope="col" className="pb-3 pl-3 text-right font-medium">Spent</th>
                  </tr>
                </thead>
                <tbody>
                  {(["core", "stretch"] as const).map((tier) =>
                    c.budget
                      .filter((b) => b.tier === tier)
                      .map((b, i) => (
                        <tr key={b.id} className={`border-t border-ink align-top ${tier === "stretch" && i === 0 ? "border-t-2" : ""}`}>
                          <th scope="row" className="py-4 pr-4 font-normal">
                            <span className="font-semibold">{b.title}</span>
                            {tier === "stretch" && (
                              <span className={`${label} ml-2 border border-ink px-1.5 py-0.5`}>Stretch</span>
                            )}
                            <span className="mt-1 block text-sm leading-[1.5] text-muted">{b.description}</span>
                            <span className={`${label} mt-2 block text-muted sm:hidden`}>{CATEGORY_LABEL[b.category]}</span>
                          </th>
                          <td className={`${label} hidden py-4 pr-4 sm:table-cell`}>{CATEGORY_LABEL[b.category]}</td>
                          <td className="py-4 pl-3 text-right font-mono">{money(b.amountCents)}</td>
                          <td className="py-4 pl-3 text-right font-mono text-muted">
                            {spentByLine.has(b.id) ? money(spentByLine.get(b.id)!) : "—"}
                          </td>
                        </tr>
                      )),
                  )}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-ink">
                    <th scope="row" className="py-4 font-semibold">Goal (core lines)</th>
                    <td className="hidden sm:table-cell" />
                    <td className="py-4 pl-3 text-right font-mono font-semibold">{money(c.goalCents)}</td>
                    <td className="py-4 pl-3 text-right font-mono">{totalSpent ? money(totalSpent) : "—"}</td>
                  </tr>
                  {c.stretchCents > 0 && (
                    <tr className="border-t border-ink">
                      <th scope="row" className="py-4 font-normal">Stretch lines, funded only after the goal</th>
                      <td className="hidden sm:table-cell" />
                      <td className="py-4 pl-3 text-right font-mono">{money(c.stretchCents)}</td>
                      <td />
                    </tr>
                  )}
                </tfoot>
              </table>
            </div>
            <p className="mt-4 text-sm text-muted">
              Any change to this budget is approved by LOBY and published as an update, with the old
              and new figures.
            </p>
          </section>

          <section aria-labelledby="milestones-heading">
            <p className={label}>Milestones</p>
            <h2 id="milestones-heading" className={`${display} mt-3 text-4xl sm:text-5xl`}>
              What gets done, and when.
            </h2>
            <ol className="mt-8 border-b border-ink">
              {c.milestones.map((m) => (
                <li key={m.id} className="grid gap-3 border-t border-ink py-5 sm:grid-cols-[8rem_1fr_auto] sm:gap-6">
                  <p className={`${label} pt-1`}>Due {month(m.dueOn)}</p>
                  <div>
                    <h3 className="text-lg font-semibold">{m.title}</h3>
                    <p className="mt-1 text-[16px] leading-[1.5]">{m.deliverable}</p>
                    {m.reportedOn && (
                      <p className="mt-2 text-sm text-muted">Reported {date(m.reportedOn)}</p>
                    )}
                  </div>
                  <p>
                    <span
                      className={`${label} inline-block px-2 py-1 ${m.status === "done" ? "bg-ink text-paper" : m.status === "missed" ? "border-2 border-signal text-ink" : "border border-ink"}`}
                    >
                      {MILESTONE_LABEL[m.status]}
                    </span>
                  </p>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-sm text-muted">
              Milestones are things the campaign will deliver, not outcomes it can promise. Each one
              gets a public report within 14 days of its due date.
            </p>
          </section>

          {c.people.length > 0 && (
            <section aria-labelledby="people-heading">
              <p className={label}>The people</p>
              <h2 id="people-heading" className={`${display} mt-3 text-4xl sm:text-5xl`}>
                Who does the work.
              </h2>
              <ul className="mt-8 grid gap-6 sm:grid-cols-2">
                {c.people.map((p) => (
                  <li key={p.name} className="border-t border-ink pt-4">
                    <p className="text-lg font-semibold">{p.name}</p>
                    <p className={`${label} mt-1 text-muted`}>
                      {p.role}
                      {p.registeredLobbyist && " · Registered lobbyist"}
                    </p>
                    {p.bio && <p className="mt-2 text-[16px] leading-[1.5]">{p.bio}</p>}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section aria-labelledby="updates-heading">
            <p className={label}>Updates</p>
            <h2 id="updates-heading" className={`${display} mt-3 text-4xl sm:text-5xl`}>
              From the campaign.
            </h2>
            {c.updates.length ? (
              <ol className="mt-8 border-b border-ink">
                {c.updates.map((u) => (
                  <li key={u.id} className="border-t border-ink py-6">
                    <p className={`${label} text-muted`}>
                      {UPDATE_LABEL[u.kind]} · {date(u.publishedOn)} · {u.authorName}
                    </p>
                    <h3 className="mt-2 text-xl font-semibold">{u.title}</h3>
                    <p className={`${prose} mt-2`}>{u.body}</p>
                  </li>
                ))}
              </ol>
            ) : (
              <p className={`${prose} mt-6`}>No updates yet. Campaigns post at least once a month.</p>
            )}
          </section>

          {c.spend.length > 0 && (
            <section aria-labelledby="spend-heading">
              <p className={label}>Spending</p>
              <h2 id="spend-heading" className={`${display} mt-3 text-4xl sm:text-5xl`}>
                Every dollar out.
              </h2>
              <div className="mt-8 overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <caption className="sr-only">Money spent so far</caption>
                  <thead>
                    <tr className={`${label} text-muted`}>
                      <th scope="col" className="pb-3 font-medium">Date</th>
                      <th scope="col" className="pb-3 font-medium">What</th>
                      <th scope="col" className="pb-3 text-right font-medium">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...c.spend]
                      .sort((a, b) => (a.spentOn < b.spentOn ? -1 : 1))
                      .map((s) => (
                        <tr key={s.id} className="border-t border-ink">
                          <td className="py-3 pr-4 font-mono text-sm">{s.spentOn}</td>
                          <td className="py-3 pr-4">{s.description}</td>
                          <td className="py-3 text-right font-mono">{money(s.amountCents)}</td>
                        </tr>
                      ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-ink font-semibold">
                      <td colSpan={2} className="py-3">Spent, of {money(c.raisedCents)} raised before fees</td>
                      <td className="py-3 text-right font-mono">{money(totalSpent)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </section>
          )}

          {taking && c.fundingMode === "pledge" && (
            <section id="pledge" aria-labelledby="pledge-heading" className="scroll-mt-6 pt-2">
              <p className={label}>Back this campaign</p>
              <h2 id="pledge-heading" className={`${display} mt-3 text-4xl sm:text-5xl`}>
                Pledge your support.
              </h2>
              <ol className="mt-6 grid gap-4 sm:grid-cols-3">
                {[
                  ["Pledge now", "Choose an amount. Nothing is charged."],
                  ["Confirm by email", "Your pledge counts in the total once you click the link."],
                  ["Give when it opens", "In January we email you once. Turn your pledge into a gift, or don’t."],
                ].map(([t, d], i) => (
                  <li key={t} className="border-t border-ink pt-3">
                    <p className={`${label} text-muted`}>0{i + 1}</p>
                    <p className="mt-1 font-semibold">{t}</p>
                    <p className="mt-1 text-[15px] leading-[1.5]">{d}</p>
                  </li>
                ))}
              </ol>
              <div className="mt-8 max-w-2xl">
                <PledgeForm
                  campaignSlug={c.slug}
                  campaignTitle={c.title}
                  orgName={c.organization.displayName}
                  legalName={c.organization.legalName}
                  ein={c.organization.ein}
                  nonprofitType={c.organization.nonprofitType}
                  raisedCents={c.raisedCents}
                  isExample={c.isExample}
                />
              </div>
            </section>
          )}

          <section aria-labelledby="promises-heading" className="border-t border-ink pt-10">
            <p className={label}>Our rules for every campaign</p>
            <h2 id="promises-heading" className={`${display} mt-3 text-3xl sm:text-4xl`}>
              What you can hold them to.
            </h2>
            <ul className={`${prose} mt-6 grid gap-4 sm:grid-cols-2`}>
              <li className="border-t border-ink pt-3">An update at least every month.</li>
              <li className="border-t border-ink pt-3">A report on each milestone within 14 days of its due date.</li>
              <li className="border-t border-ink pt-3">Budget changes approved and published, old and new.</li>
              <li className="border-t border-ink pt-3">A final report on every dollar within 60 days of the end.</li>
            </ul>
            <p className="mt-6 text-sm text-muted">
              If a campaign goes quiet for 45 days, LOBY says so on this page and pauses new pledges.{" "}
              <Link href="/rules" className="underline underline-offset-4">Read the campaign rules</Link>.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}

function FundingPanel({ c }: { c: Campaign }) {
  const verb = c.fundingMode === "pledge" ? "pledged" : "raised";
  const pct = percent(c.raisedCents, c.goalCents);
  // The bar stops at 100%; the figure says how far past the goal a campaign went.
  const shown = c.goalCents > 0 ? Math.round((c.raisedCents / c.goalCents) * 100) : 0;
  return (
    <div className="border-2 border-ink bg-white p-6">
      <div className="flex items-center justify-between gap-2">
        <p className={label}>{c.isExample ? "Example figures" : c.fundingMode === "pledge" ? "Pledges so far" : "Raised so far"}</p>
        <span className={`${label} border border-ink px-2 py-0.5`}>{STATUS_LABEL[c.status]}</span>
      </div>
      <p className={`${display} mt-4 text-6xl`}>{money(c.raisedCents)}</p>
      <p className="mt-2 font-mono text-sm">
        {verb} of a {money(c.goalCents)} goal · {shown}%
      </p>
      <div className="mt-4">
        <Progress value={c.raisedCents} max={c.goalCents} label={`${pct}% of the goal`} />
      </div>
      <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-ink pt-4">
        <div>
          <dt className={`${label} text-muted`}>Backers</dt>
          <dd className="mt-1 font-mono text-lg">{c.backerCount.toLocaleString("en-US")}</dd>
        </div>
        <div>
          <dt className={`${label} text-muted`}>{c.status === "live" || c.status === "paused" ? "Ends" : "Ended"}</dt>
          <dd className="mt-1 font-mono text-lg">{month(c.endsOn)}</dd>
        </div>
      </dl>
      {c.status === "live" && c.fundingMode === "pledge" ? (
        <a
          href="#pledge"
          className="mt-6 block bg-ink px-6 py-4 text-center font-semibold text-paper decoration-signal decoration-2 underline-offset-4 hover:underline"
        >
          Pledge <span aria-hidden="true">→</span>
        </a>
      ) : (
        <p className="mt-6 border-t border-ink pt-4 text-sm">
          {c.status === "live"
            ? "Gifts open with LOBY’s public launch."
            : "This campaign is no longer taking support. Its reports stay here."}
        </p>
      )}
      {c.fundingMode === "pledge" && (
        <p className="mt-3 text-sm text-muted">Only confirmed pledges count. A pledge is not a payment.</p>
      )}
    </div>
  );
}

function OrgPanel({ c }: { c: Campaign }) {
  const o = c.organization;
  return (
    <div className="border border-ink p-6">
      <p className={label}>Run by</p>
      <p className="mt-2 text-lg font-semibold">{o.displayName}</p>
      {!c.recipientConfirmed && (
        <p className={`${label} mt-2 inline-block border-2 border-signal px-2 py-0.5`}>Being confirmed</p>
      )}
      <dl className="mt-4 space-y-2 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted">Tax status</dt>
          <dd className="font-mono">{NONPROFIT_LABEL[o.nonprofitType]}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted">EIN</dt>
          <dd className="font-mono">{o.ein}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted">Registered in</dt>
          <dd className="font-mono">{o.state}</dd>
        </div>
        {o.irsVerifiedOn && (
          <div className="flex justify-between gap-4">
            <dt className="text-muted">IRS record checked</dt>
            <dd className="font-mono">{o.irsVerifiedOn}</dd>
          </div>
        )}
      </dl>
      <p className="mt-4 border-t border-ink pt-4 text-[16px] font-semibold leading-[1.5]">{DEDUCTIBILITY[o.nonprofitType]}</p>
      {o.website && (
        <p className="mt-3 text-sm">
          <a href={o.website} className="underline underline-offset-4" rel="noopener noreferrer">
            {o.website.replace(/^https?:\/\//, "")}
          </a>
        </p>
      )}
    </div>
  );
}
