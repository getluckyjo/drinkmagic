"use client";

import { useActionState } from "react";
import { requestSignIn } from "@/app/actions/admin";
import type { SignInState } from "@/app/actions/types";
import { FormError, TextField } from "@/components/fields";
import { SubmitButton } from "@/components/submit-button";
import { Notice } from "@/components/ui";

export function SignInForm() {
  const [state, action, pending] = useActionState<SignInState, FormData>(requestSignIn, { status: "idle" });

  if (state.status === "sent") {
    return (
      <div aria-live="polite">
        <Notice title="Check your email">
          <p>
            If {state.email} is on the reviewer list, a sign-in link is on its way. It works once,
            for one hour. Open it on this device.
          </p>
        </Notice>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-6" noValidate>
      {state.status === "error" && <FormError message={state.message} />}
      <TextField
        id="email"
        name="email"
        type="email"
        text="Email"
        hint="Only LOBY reviewers can sign in."
        autoComplete="email"
        inputMode="email"
        required
        defaultValue={state.status === "error" ? state.email : undefined}
      />
      <SubmitButton pending={pending}>Email me a sign-in link</SubmitButton>
    </form>
  );
}
