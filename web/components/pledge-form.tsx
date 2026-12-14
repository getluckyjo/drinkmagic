"use client";

import { useActionState, useState } from "react";
import { submitPledge } from "@/app/actions/pledge";
import type { PledgeState } from "@/app/actions/types";
import { Checkbox, FormError, SelectField, TextField } from "@/components/fields";
import { SubmitButton } from "@/components/submit-button";
import { Turnstile } from "@/components/turnstile";
import { label, Notice } from "@/components/ui";
import { giftBreakdown } from "@/lib/fees";
import { DEDUCTIBILITY, money, US_STATES } from "@/lib/format";
import { PLEDGE_MAX_CENTS, PLEDGE_MIN_CENTS, PLEDGE_PRESETS_CENTS } from "@/lib/limits";
import type { NonprofitType } from "@/lib/types";
import { dollarsToCents } from "@/lib/validate";

export function PledgeForm({
  campaignSlug,
  campaignTitle,
  orgName,
  legalName,
  ein,
  nonprofitType,
  raisedCents,
  isExample,
}: {
  campaignSlug: string;
  campaignTitle: string;
  orgName: string;
  legalName: string;
  ein: string;
  nonprofitType: NonprofitType;
  raisedCents: number;
  isExample: boolean;
}) {
  const [state, action, pending] = useActionState<PledgeState, FormData>(submitPledge, {
    status: "idle",
  });
  const [amount, setAmount] = useState(state.status === "error" ? state.values.amount : "25");

  if (state.status === "sent") {
    return (
      <div aria-live="polite">
        <Notice title={state.preview ? "Preview: nothing saved" : "Check your inbox"}>
          {state.preview ? (
            <p>
              {isExample
                ? "This is an example campaign, so nothing was saved and no email was sent."
                : "Pledging opens when the beta goes live. Nothing was saved and no email was sent."}{" "}
              On a real campaign, you&rsquo;d now get an email with a link. Your pledge counts once
              you click it.
            </p>
          ) : (
            <p>
              We&rsquo;ve sent a link to <strong>{state.email}</strong>. Your pledge counts once you
              click it. The link works for 7 days. Can&rsquo;t see it? Check spam, or pledge again
              to get a new link.
            </p>
          )}
        </Notice>
      </div>
    );
  }

  const errors = state.status === "error" ? state.fieldErrors : {};
  const values = state.status === "error" ? state.values : undefined;
  const cents = dollarsToCents(amount);
  const valid = cents !== null && cents >= PLEDGE_MIN_CENTS && cents <= PLEDGE_MAX_CENTS;
  const b = valid ? giftBreakdown(cents, raisedCents) : null;

  return (
    <form action={action} noValidate className="space-y-6" aria-describedby="pledge-disclosures pledge-explainer">
      <input type="hidden" name="campaign" value={campaignSlug} />
      {state.status === "error" && <FormError message={state.message} />}

      <fieldset>
        <legend className={label}>Your pledge, in US dollars</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {PLEDGE_PRESETS_CENTS.map((c) => {
            const v = String(c / 100);
            const active = amount === v;
            return (
              <button
                key={c}
                type="button"
                aria-pressed={active}
                onClick={() => setAmount(v)}
                className={`border-2 border-ink px-4 py-2 font-mono text-sm font-medium ${active ? "bg-ink text-paper" : "bg-white"}`}
              >
                {money(c)}
              </button>
            );
          })}
        </div>
        <div className="mt-4">
          <label htmlFor="pledge-amount" className={label}>
            Amount
          </label>
          <p id="pledge-amount-hint" className="mt-1 text-sm text-muted">
            Between $5 and $10,000.
          </p>
          <div
            className={`mt-2 flex items-center bg-white ${errors.amount ? "border-2 border-signal" : "border border-ink"}`}
          >
            <span aria-hidden="true" className="pl-3 font-mono text-lg">
              $
            </span>
            <input
              id="pledge-amount"
              name="amount"
              inputMode="decimal"
              autoComplete="off"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              aria-invalid={errors.amount ? true : undefined}
              aria-describedby={errors.amount ? "pledge-amount-hint pledge-amount-error" : "pledge-amount-hint"}
              className="w-full bg-transparent px-2 py-3 text-[17px] outline-offset-0"
            />
          </div>
          {errors.amount && (
            <p id="pledge-amount-error" className="mt-2 text-sm font-semibold">
              <span aria-hidden="true" className="mr-1 inline-block h-2 w-2 bg-signal" />
              {errors.amount}
            </p>
          )}
        </div>
      </fieldset>

      <TextField
        id="pledge-email"
        name="email"
        type="email"
        text="Email"
        autoComplete="email"
        inputMode="email"
        error={errors.email}
        defaultValue={values?.email}
        required
      />
      <div className="grid gap-6 sm:grid-cols-2">
        <TextField
          id="pledge-first-name"
          name="firstName"
          text="First name (optional)"
          autoComplete="given-name"
          defaultValue={values?.firstName}
        />
        <SelectField
          id="pledge-state"
          name="state"
          text="State"
          options={US_STATES}
          error={errors.state}
          defaultValue={values?.state}
          required
        />
      </div>

      <div className="space-y-4 border-t border-ink pt-5">
        <Checkbox id="pledge-consent" name="consent" error={errors.consent} required>
          I understand this is a <strong>non-binding pledge, not a payment</strong>. LOBY stores my
          email, state and pledge to count it and to email me about this campaign, and never sells
          or shares them. When gifts open, LOBY emails me once to ask whether I want to give.
        </Checkbox>
        <Checkbox id="pledge-share" name="share">
          Share my name and email with {orgName}. (Optional. Without this, they only see totals.)
        </Checkbox>
        <Checkbox id="pledge-news" name="news">
          Also send me LOBY&rsquo;s monthly ledger: what came in and what went out. (Optional.)
        </Checkbox>
      </div>

      <Turnstile />

      <div className="space-y-3">
        <SubmitButton pending={pending}>
          Pledge {valid ? money(cents!, { cents: cents! % 100 !== 0 }) : ""} <span aria-hidden="true">→</span>
        </SubmitButton>
        <div id="pledge-disclosures" className="space-y-3 border-t border-ink pt-4 text-[16px] leading-[1.5]">
          <p>
            Pledges and gifts are to <strong>{legalName}</strong> (EIN {ein}), not to LOBY. When
            gifts open, each gift is charged on {orgName}&rsquo;s own payment account, so the money
            reaches them the moment you give. LOBY never holds it.
          </p>
          <p>
            <strong>{DEDUCTIBILITY[nonprofitType]}</strong> A pledge is not a gift: any deduction
            counts in the year you actually give.
          </p>
          <p>
            If {orgName} loses its tax-exempt status or good standing, or the campaign is cancelled
            before gifts open, your pledge lapses and we tell you. No money will have moved.
          </p>
        </div>
        <p id="pledge-explainer" className="text-sm leading-[1.5] text-muted">
          {b ? (
            <>
              When gifts open, about <strong className="text-ink">{money(b.toCampaignCents, { cents: true })}</strong>{" "}
              of a {money(b.amountCents, { cents: true })} gift would reach {orgName} for
              &ldquo;{campaignTitle}&rdquo;. LOBY&rsquo;s fee: {money(b.platformFeeCents, { cents: true })}. Card
              processing, passed on at cost: about {money(b.cardFeeCents, { cents: true })}.
            </>
          ) : (
            "Enter an amount to see how much would reach the campaign."
          )}
        </p>
      </div>
    </form>
  );
}
