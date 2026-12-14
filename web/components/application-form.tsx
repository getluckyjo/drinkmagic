"use client";

import { useActionState, useState } from "react";
import { submitApplication } from "@/app/actions/apply";
import type { ApplicationState } from "@/app/actions/types";
import { Checkbox, FormError, SelectField, TextArea, TextField } from "@/components/fields";
import { SubmitButton } from "@/components/submit-button";
import { Turnstile } from "@/components/turnstile";
import { display, label, Notice } from "@/components/ui";
import { US_STATES } from "@/lib/format";
import { ATTESTATIONS } from "@/lib/limits";

const TYPES = [
  ["501c3", "501(c)(3): charity"],
  ["501c4", "501(c)(4): social welfare"],
] as const;
const LEVELS = [
  ["federal", "Federal"],
  ["state", "State"],
  ["local", "Local"],
] as const;
const ADVOCACY = [
  ["in_house", "Our own staff"],
  ["registered_lobbyist", "A registered lobbyist we hire"],
  ["firm", "A public affairs or lobbying firm"],
  ["not_yet", "Not decided yet"],
] as const;
const H_ELECTION = [
  ["yes", "Yes, we’ve made the 501(h) election"],
  ["no", "No, we use the substantial part test"],
  ["unsure", "Not sure"],
] as const;

function Section({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <fieldset className="grid gap-6 border-t border-ink pt-8 lg:grid-cols-12">
      <legend className="sr-only">{title}</legend>
      <div className="lg:col-span-4" aria-hidden="true">
        <p className={`${label} text-muted`}>{n}</p>
        <p className={`${display} mt-2 text-3xl`}>{title}</p>
      </div>
      <div className="grid gap-6 lg:col-span-8">{children}</div>
    </fieldset>
  );
}

export function ApplicationForm() {
  const [state, action, pending] = useActionState<ApplicationState, FormData>(submitApplication, {
    status: "idle",
  });
  const v = state.status === "error" ? state.values : undefined;
  const e = state.status === "error" ? state.fieldErrors : {};
  const [type, setType] = useState(v?.nonprofitType ?? "");

  if (state.status === "received") {
    return (
      <div aria-live="polite">
        <Notice title={state.preview ? "Preview: nothing saved" : "Application received"}>
          {state.preview ? (
            <p>
              Applications open when the beta goes live. Nothing was saved. Until then, email us
              about your campaign.
            </p>
          ) : (
            <p>
              Thanks. We&rsquo;ve emailed a copy to <strong>{state.email}</strong>. We check your
              organization&rsquo;s IRS and state records, then reply within 5 business days, usually
              to book a 30-minute call.
            </p>
          )}
        </Notice>
      </div>
    );
  }

  return (
    <form
      action={action}
      noValidate
      className="space-y-10"
      onChange={(ev) => {
        // Show the 501(h) question only for 501(c)(3)s.
        const t: EventTarget = ev.target;
        if (t instanceof HTMLSelectElement && t.name === "nonprofitType") setType(t.value);
      }}
    >
      {state.status === "error" && <FormError message={state.message} />}

      <Section n="01" title="Your organization">
        <TextField id="a-legal" name="legalName" text="Legal name" autoComplete="organization" error={e.legalName} defaultValue={v?.legalName} required />
        <div className="grid gap-6 sm:grid-cols-2">
          <TextField id="a-ein" name="ein" text="EIN" hint="Nine digits, like 12-3456789." inputMode="numeric" error={e.ein} defaultValue={v?.ein} required />
          <SelectField id="a-type" name="nonprofitType" text="Tax status" options={TYPES} error={e.nonprofitType} defaultValue={v?.nonprofitType} required />
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          <TextField id="a-website" name="website" text="Website (optional)" inputMode="url" error={e.website} defaultValue={v?.website} />
          <SelectField id="a-state" name="orgState" text="State of registration" options={US_STATES} error={e.orgState} defaultValue={v?.orgState} required />
        </div>
        {type === "501c3" && (
          <SelectField
            id="a-h"
            name="hElection"
            text="501(h) election"
            hint="501(c)(3)s can lobby only within limits. This tells us which limits apply to you."
            options={H_ELECTION}
            error={e.hElection}
            defaultValue={v?.hElection}
            required
          />
        )}
      </Section>

      <Section n="02" title="You">
        <div className="grid gap-6 sm:grid-cols-2">
          <TextField id="a-name" name="contactName" text="Your name" autoComplete="name" error={e.contactName} defaultValue={v?.contactName} required />
          <TextField id="a-role" name="contactRole" text="Your role" autoComplete="organization-title" error={e.contactRole} defaultValue={v?.contactRole} required />
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          <TextField id="a-email" name="contactEmail" type="email" text="Email" autoComplete="email" inputMode="email" error={e.contactEmail} defaultValue={v?.contactEmail} required />
          <TextField id="a-phone" name="contactPhone" type="tel" text="Phone (optional)" autoComplete="tel" inputMode="tel" defaultValue={v?.contactPhone} />
        </div>
      </Section>

      <Section n="03" title="The campaign">
        <TextField id="a-title" name="campaignTitle" text="Working title" error={e.campaignTitle} defaultValue={v?.campaignTitle} required />
        <TextArea id="a-change" name="theChange" text="The change you want" hint="Specific and checkable: a bill, a rule, a decision. Not a slogan." error={e.theChange} defaultValue={v?.theChange} required />
        <div className="grid gap-6 sm:grid-cols-2">
          <SelectField id="a-level" name="level" text="Level" options={LEVELS} error={e.level} defaultValue={v?.level} required />
          <TextField id="a-where" name="jurisdiction" text="Where" hint="For example: U.S. Congress, Ohio General Assembly, Denver City Council." error={e.jurisdiction} defaultValue={v?.jurisdiction} required />
        </div>
        <TextArea id="a-why" name="whyNow" text="Why now" hint="What makes the next few months the right time? A session, a vote, a rule-making deadline." error={e.whyNow} defaultValue={v?.whyNow} required rows={3} />
        <div className="grid gap-6 sm:grid-cols-2">
          <TextField id="a-budget" name="budget" text="Budget estimate (USD)" inputMode="decimal" hint="Roughly what the work costs. We’ll build the line-by-line budget together." error={e.budget} defaultValue={v?.budget} required />
          <SelectField id="a-advocacy" name="advocacyBy" text="Who does the advocacy" options={ADVOCACY} error={e.advocacyBy} defaultValue={v?.advocacyBy} required />
        </div>
        <TextArea id="a-timeline" name="timeline" text="Rough timeline" hint="The main steps and when. These become your milestones." error={e.timeline} defaultValue={v?.timeline} required rows={3} />
      </Section>

      <Section n="04" title="Our rules">
        <div className="space-y-4">
          {ATTESTATIONS.map(([k, t]) => (
            <Checkbox key={k} id={`a-attest-${k}`} name={`attest_${k}`} required>
              {t}
            </Checkbox>
          ))}
          {e.attestations && (
            <p className="text-sm font-semibold">
              <span aria-hidden="true" className="mr-1 inline-block h-2 w-2 bg-signal" />
              {e.attestations}
            </p>
          )}
        </div>
        <Turnstile />
        <SubmitButton pending={pending}>
          Send application <span aria-hidden="true">→</span>
        </SubmitButton>
      </Section>
    </form>
  );
}
