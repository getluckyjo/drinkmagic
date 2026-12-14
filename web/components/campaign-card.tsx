import Link from "next/link";
import { display, ExampleTag, label, Progress } from "@/components/ui";
import { date, money, NONPROFIT_LABEL, percent, STATUS_LABEL } from "@/lib/format";
import type { Campaign } from "@/lib/types";

export function CampaignCard({ c }: { c: Campaign }) {
  const verb = c.fundingMode === "pledge" ? "pledged" : "raised";
  return (
    <article className="flex h-full flex-col border-2 border-ink bg-white p-6">
      <div className="flex flex-wrap items-center gap-2">
        {c.isExample && <ExampleTag />}
        <span className={`${label} text-muted`}>
          {c.level} · {c.jurisdiction} · {STATUS_LABEL[c.status]}
        </span>
      </div>
      <h3 className={`${display} mt-4 text-3xl`}>
        <Link href={`/campaigns/${c.slug}`} className="hover:underline hover:decoration-signal hover:decoration-2 hover:underline-offset-4">
          {c.title}
        </Link>
      </h3>
      <p className="mt-3 flex-1 text-[16px] leading-[1.5]">{c.ask}</p>
      <div className="mt-6">
        <Progress value={c.raisedCents} max={c.goalCents} label={`${percent(c.raisedCents, c.goalCents)}% of goal`} />
        <p className="mt-3 flex flex-wrap justify-between gap-2 font-mono text-sm">
          <span>
            <strong>{money(c.raisedCents)}</strong> {verb} of {money(c.goalCents)}
          </span>
          <span>{c.backerCount.toLocaleString("en-US")} backers</span>
        </p>
        <p className={`${label} mt-4 border-t border-ink pt-3 text-muted`}>
          {c.organization.displayName} · <span className="normal-case">{NONPROFIT_LABEL[c.organization.nonprofitType]}</span> ·{" "}
          {c.status === "live" || c.status === "paused" ? "Ends" : "Ended"} {date(c.endsOn)}
        </p>
      </div>
    </article>
  );
}
