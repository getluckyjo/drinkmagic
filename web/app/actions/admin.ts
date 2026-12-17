"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { authClient, currentReviewer, isReviewer } from "@/lib/admin-auth";
import { APPLICATION_STATUSES } from "@/lib/data/admin";
import { config, databaseConnected } from "@/lib/config";
import { adminDb } from "@/lib/supabase";
import { allowRequest, TOO_MANY } from "@/lib/rate-limit";
import { isEmail } from "@/lib/validate";
import type { SignInState } from "./types";

/**
 * Sends a sign-in link to a reviewer. Anyone not on ADMIN_EMAILS gets the same answer as a
 * reviewer, so the form never reveals who the reviewers are; only reviewers get an email.
 */
export async function requestSignIn(_prev: SignInState, fd: FormData): Promise<SignInState> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase().slice(0, 254);
  if (!isEmail(email)) return { status: "error", message: "Enter a valid email address.", email };
  if (!databaseConnected())
    return { status: "error", message: "Sign-in works once the database is linked.", email };
  if (!(await allowRequest("signIn"))) return { status: "error", message: TOO_MANY, email };

  if (isReviewer(email)) {
    // Reviewers get an account made for them here, so public sign-ups can stay switched off in
    // Supabase. "Already registered" is the normal case after the first sign-in.
    await adminDb().auth.admin.createUser({ email, email_confirm: true });
    const { error } = await (await authClient()).auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${config.siteUrl}/admin/auth/callback`, shouldCreateUser: false },
    });
    if (error) {
      console.error(`[admin] sign-in link failed: ${error.message}`);
      return { status: "error", message: "We couldn’t send the link. Try again in a minute.", email };
    }
  }
  return { status: "sent", email };
}

export async function signOut(): Promise<void> {
  if (databaseConnected()) await (await authClient()).auth.signOut();
  redirect("/admin/sign-in");
}

/** Moves an application along the review steps. Reviewers only. */
export async function setApplicationStatus(fd: FormData): Promise<void> {
  const id = String(fd.get("id") ?? "");
  const status = String(fd.get("status") ?? "");
  if (!databaseConnected()) return;
  if (!(await currentReviewer())) redirect("/admin/sign-in");
  if (!/^[0-9a-f-]{36}$/.test(id) || !(APPLICATION_STATUSES as readonly string[]).includes(status)) return;
  const { error } = await adminDb().from("applications").update({ status }).eq("id", id);
  if (error) console.error(`[admin] status update failed: ${error.message}`);
  refresh();
}
