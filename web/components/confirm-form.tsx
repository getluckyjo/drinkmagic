"use client";

import Link from "next/link";
import { useActionState } from "react";
import { confirmPledge } from "@/app/actions/pledge";
import type { ConfirmState } from "@/app/actions/types";
import { FormError } from "@/components/fields";
import { SubmitButton } from "@/components/submit-button";
import { Notice } from "@/components/ui";
import { money } from "@/lib/format";

export function ConfirmForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState<ConfirmState, FormData>(confirmPledge, {
    status: "idle",
  });

  if (state.status === "confirmed") {
    return (
      <div aria-live="polite" className="space-y-6">
        <Notice title="Confirmed">
          <p>
            Your {money(state.amountCents)} pledge to &ldquo;{state.campaignTitle}&rdquo; now counts.
            We&rsquo;ve emailed you what happens next.
          </p>
        </Notice>
        <p>
          <Link href={`/campaigns/${state.campaignSlug}`} className="font-semibold underline underline-offset-4">
            Back to the campaign
          </Link>
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      {state.status === "error" && <FormError message={state.message} />}
      <SubmitButton pending={pending}>
        Confirm my pledge <span aria-hidden="true">→</span>
      </SubmitButton>
    </form>
  );
}
