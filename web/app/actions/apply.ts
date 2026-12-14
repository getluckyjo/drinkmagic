"use server";

import { config, databaseConnected } from "@/lib/config";
import { sendEmail } from "@/lib/email";
import { applicationAlertEmail, applicationReceivedEmail } from "@/lib/emails";
import { adminDb } from "@/lib/supabase";
import { allowRequest, TOO_MANY } from "@/lib/rate-limit";
import { verifyHuman } from "@/lib/turnstile";
import { checked, dollarsToCents, isEmail, isState, isUrl, normalizeEin, text } from "@/lib/validate";
import type { NonprofitType } from "@/lib/types";
import { ATTESTATIONS } from "@/lib/limits";
import type { ApplicationState, FieldErrors } from "./types";

export async function submitApplication(_prev: ApplicationState, fd: FormData): Promise<ApplicationState> {
  const values: Record<string, string> = {};
  for (const [name, max] of [
    ["legalName", 200], ["ein", 20], ["nonprofitType", 10], ["website", 200], ["orgState", 2],
    ["contactName", 120], ["contactRole", 120], ["contactEmail", 254], ["contactPhone", 40],
    ["campaignTitle", 120], ["theChange", 1500], ["level", 10], ["jurisdiction", 200],
    ["whyNow", 1500], ["budget", 20], ["timeline", 1000], ["advocacyBy", 40], ["hElection", 10],
  ] as const) {
    values[name] = text(fd, name, max);
  }
  values.orgState = values.orgState.toUpperCase();
  values.contactEmail = values.contactEmail.toLowerCase();

  const e: FieldErrors = {};
  const need = (k: string, msg: string) => {
    if (!values[k]) e[k] = msg;
  };
  need("legalName", "Enter your organization's legal name.");
  const ein = normalizeEin(values.ein);
  if (!ein) e.ein = "An EIN has nine digits, like 12-3456789.";
  if (values.nonprofitType !== "501c3" && values.nonprofitType !== "501c4")
    e.nonprofitType = "Choose 501(c)(3) or 501(c)(4).";
  if (values.website && !isUrl(values.website)) e.website = "Enter a web address, like example.org.";
  if (!isState(values.orgState)) e.orgState = "Choose a state.";
  need("contactName", "Enter your name.");
  need("contactRole", "Enter your role.");
  if (!isEmail(values.contactEmail)) e.contactEmail = "Enter a valid email address.";
  need("campaignTitle", "Give the campaign a working title.");
  if (values.theChange.length < 20) e.theChange = "Describe the change in a sentence or two.";
  if (!["federal", "state", "local"].includes(values.level)) e.level = "Choose a level.";
  need("jurisdiction", "Say where: Congress, a state legislature, a city council, an agency.");
  if (values.whyNow.length < 20) e.whyNow = "Tell us why now, in a sentence or two.";
  const budgetCents = dollarsToCents(values.budget);
  if (!budgetCents) e.budget = "Enter an estimate in dollars.";
  need("timeline", "Give a rough timeline.");
  need("advocacyBy", "Choose who will do the advocacy.");
  if (values.nonprofitType === "501c3" && !["yes", "no", "unsure"].includes(values.hElection))
    e.hElection = "Tell us whether you've made the 501(h) election.";
  const attestations = Object.fromEntries(ATTESTATIONS.map(([k]) => [k, checked(fd, `attest_${k}`)]));
  if (!Object.values(attestations).every(Boolean)) e.attestations = "Confirm all four statements.";

  if (Object.keys(e).length) {
    return { status: "error", message: "Check the highlighted fields.", fieldErrors: e, values };
  }
  if (!(await allowRequest("apply"))) {
    return { status: "error", message: TOO_MANY, fieldErrors: {}, values };
  }
  if (!(await verifyHuman(text(fd, "cf-turnstile-response", 4096) || null))) {
    return { status: "error", message: "We couldn't check you're human. Try again.", fieldErrors: {}, values };
  }

  if (!databaseConnected()) {
    return { status: "received", preview: true, email: values.contactEmail };
  }

  const nonprofitType = values.nonprofitType as NonprofitType;
  const { error } = await adminDb().from("applications").insert({
    legal_name: values.legalName,
    ein,
    nonprofit_type: nonprofitType,
    website: values.website || null,
    org_state: values.orgState,
    contact_name: values.contactName,
    contact_role: values.contactRole,
    contact_email: values.contactEmail,
    contact_phone: values.contactPhone || null,
    campaign_title: values.campaignTitle,
    the_change: values.theChange,
    level: values.level,
    jurisdiction: values.jurisdiction,
    why_now: values.whyNow,
    budget_estimate_cents: budgetCents,
    timeline: values.timeline,
    advocacy_by: values.advocacyBy,
    h_election: nonprofitType === "501c3" ? values.hElection : null,
    attestations: { ...attestations, agreed_at: new Date().toISOString() },
  });
  if (error) throw new Error("Could not save the application");

  const received = applicationReceivedEmail({
    contactName: values.contactName,
    campaignTitle: values.campaignTitle,
  });
  await sendEmail({ to: values.contactEmail, ...received, template: "application_received" });
  if (config.adminEmail) {
    const alert = applicationAlertEmail({
      legalName: values.legalName,
      ein: ein!,
      nonprofitType,
      campaignTitle: values.campaignTitle,
      budgetCents: budgetCents!,
      contactEmail: values.contactEmail,
    });
    await sendEmail({ to: config.adminEmail, ...alert, template: "application_alert" });
  }
  return { status: "received", preview: false, email: values.contactEmail };
}
