"use client";

import { useState } from "react";
import { label } from "@/components/ui";
import { giftBreakdown } from "@/lib/fees";
import { money } from "@/lib/format";
import { dollarsToCents } from "@/lib/validate";

const STAGES = [
  ["0", "Under $50k"],
  ["5000000", "$50k to $250k"],
  ["25000000", "Over $250k"],
] as const;

export function FeeCalculator() {
  const [amount, setAmount] = useState("50");
  const [raised, setRaised] = useState("0");
  const cents = dollarsToCents(amount);
  const b = cents ? giftBreakdown(cents, Number(raised)) : null;

  return (
    <div className="border-2 border-ink bg-white p-6">
      <p className={label}>Fee calculator</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="calc-amount" className={label}>
            A gift of
          </label>
          <div className="mt-2 flex items-center border border-ink">
            <span aria-hidden="true" className="pl-3 font-mono text-lg">$</span>
            <input
              id="calc-amount"
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full bg-transparent px-2 py-3 text-[17px]"
            />
          </div>
        </div>
        <div>
          <label htmlFor="calc-stage" className={label}>
            To a campaign that has raised
          </label>
          <select
            id="calc-stage"
            value={raised}
            onChange={(e) => setRaised(e.target.value)}
            className="mt-2 w-full border border-ink bg-white px-3 py-3 text-[17px]"
          >
            {STAGES.map(([v, t]) => (
              <option key={v} value={v}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>
      <dl className="mt-6 border-b border-ink" aria-live="polite">
        {b ? (
          <>
            <Row k="Your gift" v={money(b.amountCents, { cents: true })} />
            <Row k="LOBY’s fee" v={`− ${money(b.platformFeeCents, { cents: true })}`} />
            <Row k="Card processing, at cost (estimate)" v={`− ${money(b.cardFeeCents, { cents: true })}`} />
            <Row k="Reaches the campaign" v={money(b.toCampaignCents, { cents: true })} strong />
          </>
        ) : (
          <Row k="Enter an amount" v="" />
        )}
      </dl>
      <p className="mt-4 text-sm text-muted">
        Card processing is Stripe&rsquo;s standard US price, 2.9% + 30¢, charged on the nonprofit&rsquo;s
        own account. Eligible 501(c)(3)s can apply for a lower rate.
      </p>
    </div>
  );
}

function Row({ k, v, strong }: { k: string; v: string; strong?: boolean }) {
  return (
    <div className={`flex justify-between gap-4 border-t border-ink py-3 ${strong ? "font-semibold" : ""}`}>
      <dt>{k}</dt>
      <dd className="font-mono">{v}</dd>
    </div>
  );
}
