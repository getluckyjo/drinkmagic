"use server";

import { updateTag } from "next/cache";
import { config, databaseConnected } from "@/lib/config";
import { getCampaign, TAGS } from "@/lib/data";
import { recentEmailCount, sendEmail } from "@/lib/email";
import { pledgeAlreadyConfirmedEmail, pledgeConfirmEmail, pledgeConfirmedEmail } from "@/lib/emails";
import { adminDb } from "@/lib/supabase";
import { pledgeLinkState } from "@/lib/pledge-link";
import { preferencesUrl, unsubscribeUrl } from "@/lib/preferences";
import { allowRequest, TOO_MANY } from "@/lib/rate-limit";
import { hashToken, newToken } from "@/lib/tokens";
import { verifyHuman } from "@/lib/turnstile";
import { PLATFORM_LAW_STATES, PLEDGE_MAX_CENTS, PLEDGE_MIN_CENTS } from "@/lib/limits";
import { checked, dollarsToCents, isEmail, isState, text } from "@/lib/validate";
import type { ConfirmState, FieldErrors, PledgeState } from "./types";

const TOKEN_DAYS = 7;
const MAX_EMAILS_PER_HOUR = 5;

// The exact words the backer agreed to, stored with the pledge.
const CONSENT_TEXT =
  "I understand this is a non-binding pledge, not a payment or a gift. LOBY stores my email, state and pledge to count it and to email me about this campaign, and never sells them or shares them without my permission. When gifts open, LOBY emails me once to ask whether I want to give.";

export async function submitPledge(_prev: PledgeState, fd: FormData): Promise<PledgeState> {
  const values = {
    amount: text(fd, "amount", 20),
    email: text(fd, "email", 254).toLowerCase(),
    firstName: text(fd, "firstName", 60),
    state: text(fd, "state", 2).toUpperCase(),
  };
  const slug = text(fd, "campaign", 120);
  const errors: FieldErrors = {};

  const amountCents = dollarsToCents(values.amount);
  if (amountCents === null) errors.amount = "Enter an amount in dollars, like 25.";
  else if (amountCents < PLEDGE_MIN_CENTS) errors.amount = "The smallest pledge is $5.";
  else if (amountCents > PLEDGE_MAX_CENTS) errors.amount = "The largest pledge is $10,000.";
  if (!isEmail(values.email)) errors.email = "Enter a valid email address.";
  if (!isState(values.state)) errors.state = "Choose your state.";
  if (!checked(fd, "consent")) errors.consent = "Tick the box to agree before pledging.";

  if (Object.keys(errors).length) {
    return { status: "error", message: "Check the highlighted fields.", fieldErrors: errors, values };
  }
  if (!(await allowRequest("pledge"))) {
    return { status: "error", message: TOO_MANY, fieldErrors: {}, values };
  }
  if (!(await verifyHuman(text(fd, "cf-turnstile-response", 4096) || null))) {
    return { status: "error", message: "We couldn’t check you’re human. Try again.", fieldErrors: {}, values };
  }

  const campaign = await getCampaign(slug);
  if (!campaign || campaign.status !== "live" || campaign.fundingMode !== "pledge") {
    return { status: "error", message: "This campaign isn’t taking pledges.", fieldErrors: {}, values };
  }

  // Until LOBY registers as a fundraising platform in a state with a platform law, it can't
  // take pledges from there to charities (research/07-gifting-compliance.md, section 8).
  const lawState = (PLATFORM_LAW_STATES as readonly string[]).includes(values.state);
  if (
    campaign.organization.nonprofitType === "501c3" &&
    lawState &&
    !config.platformRegisteredStates.includes(values.state)
  ) {
    return {
      status: "error",
      message:
        "We can’t take pledges from your state to charity campaigns yet, while LOBY completes its state registration. We’re sorry. Please check back in January.",
      fieldErrors: { state: "Not available in your state yet." },
      values,
    };
  }

  // Examples, and the whole site before Supabase is linked, never store anything.
  if (campaign.isExample || !databaseConnected()) {
    return { status: "sent", preview: true, email: values.email };
  }

  const db = adminDb();
  const campaignUrl = `${config.siteUrl}/campaigns/${campaign.slug}`;

  // Find or create the backer without overwriting details someone else may have entered.
  await db
    .from("backers")
    .upsert({ email: values.email }, { onConflict: "email", ignoreDuplicates: true });
  const { data: backer, error: backerError } = await db
    .from("backers")
    .select("id")
    .eq("email", values.email)
    .single();
  if (backerError || !backer) throw new Error("Could not save the pledge");

  // The same answer whatever happens next, so the form can't reveal who has pledged.
  const sent: PledgeState = { status: "sent", preview: false, email: values.email };
  if ((await recentEmailCount(values.email)) >= MAX_EMAILS_PER_HOUR) return sent;

  const { data: existing } = await db
    .from("pledges")
    .select("id, confirmed_at, cancelled_at")
    .eq("campaign_id", campaign.id)
    .eq("backer_id", backer.id)
    .maybeSingle();

  if (existing?.confirmed_at && !existing.cancelled_at) {
    const mail = pledgeAlreadyConfirmedEmail({
      campaignTitle: campaign.title,
      campaignUrl,
      preferencesUrl: preferencesUrl(backer.id),
    });
    await sendEmail({
      to: values.email,
      ...mail,
      template: "pledge_already_confirmed",
      backerId: backer.id,
      campaignId: campaign.id,
      unsubscribeUrl: unsubscribeUrl(backer.id),
    });
    return sent;
  }

  const { token, hash } = newToken();
  const pledge = {
    campaign_id: campaign.id,
    backer_id: backer.id,
    amount_cents: amountCents,
    state: values.state,
    wants_news: checked(fd, "news"),
    share_with_org: checked(fd, "share"),
    consent_text: CONSENT_TEXT,
    consented_at: new Date().toISOString(),
    confirm_token_hash: hash,
    confirm_token_expires_at: new Date(Date.now() + TOKEN_DAYS * 86_400_000).toISOString(),
    confirmed_at: null,
    cancelled_at: null,
    // A new pledge starts with the campaign's updates on.
    updates_opt_out_at: null,
  };
  const { error } = existing
    ? await db.from("pledges").update(pledge).eq("id", existing.id)
    : await db.from("pledges").insert(pledge);
  if (error) throw new Error("Could not save the pledge");

  const mail = pledgeConfirmEmail({
    campaignTitle: campaign.title,
    orgName: campaign.organization.legalName,
    nonprofitType: campaign.organization.nonprofitType,
    amountCents: amountCents!,
    confirmUrl: `${config.siteUrl}/pledge/confirm?token=${token}`,
    preferencesUrl: preferencesUrl(backer.id),
  });
  await sendEmail({
    to: values.email,
    ...mail,
    template: "pledge_confirm",
    backerId: backer.id,
    campaignId: campaign.id,
    unsubscribeUrl: unsubscribeUrl(backer.id),
  });
  return sent;
}

export async function confirmPledge(_prev: ConfirmState, fd: FormData): Promise<ConfirmState> {
  const token = text(fd, "token", 200);
  if (!token || !databaseConnected()) {
    return { status: "error", message: "This link isn’t valid." };
  }
  if (!(await allowRequest("confirm"))) return { status: "error", message: TOO_MANY };
  const db = adminDb();
  const { data: pledge } = await db
    .from("pledges")
    .select(
      "id, amount_cents, wants_news, confirmed_at, cancelled_at, confirm_token_expires_at, backer:backers ( id, email, email_confirmed_at ), campaign:campaigns ( id, slug, title, status, organization:organizations ( display_name, nonprofit_type ) )",
    )
    .eq("confirm_token_hash", hashToken(token))
    .maybeSingle();

  /* eslint-disable @typescript-eslint/no-explicit-any */
  const p = pledge as any;
  const link = pledgeLinkState(p);
  if (link === "invalid") return { status: "error", message: "This link isn’t valid." };
  if (link === "expired") {
    return { status: "error", message: "This link has expired. Pledge again to get a new one." };
  }
  /* eslint-enable @typescript-eslint/no-explicit-any */

  if (!p.confirmed_at) {
    const now = new Date().toISOString();
    const { error } = await db.from("pledges").update({ confirmed_at: now }).eq("id", p.id);
    if (error) throw new Error("Could not confirm the pledge");
    await db
      .from("backers")
      .update({
        email_confirmed_at: p.backer.email_confirmed_at ?? now,
        // Confirming a pledge is a fresh yes to email about it, so it undoes "unsubscribe from
        // everything". Other campaigns' updates and the ledger stay as the backer left them.
        unsubscribed_at: null,
        ...(p.wants_news ? { news_opt_in: true } : {}),
      })
      .eq("id", p.backer.id);

    const mail = pledgeConfirmedEmail({
      campaignTitle: p.campaign.title,
      orgName: p.campaign.organization.display_name,
      nonprofitType: p.campaign.organization.nonprofit_type,
      amountCents: Number(p.amount_cents),
      campaignUrl: `${config.siteUrl}/campaigns/${p.campaign.slug}`,
      preferencesUrl: preferencesUrl(p.backer.id),
    });
    await sendEmail({
      to: p.backer.email,
      ...mail,
      template: "pledge_confirmed",
      backerId: p.backer.id,
      campaignId: p.campaign.id,
      unsubscribeUrl: unsubscribeUrl(p.backer.id),
    });

    updateTag(TAGS.campaigns);
    updateTag(TAGS.campaign(p.campaign.slug));
    updateTag(TAGS.totals);
  }

  return {
    status: "confirmed",
    campaignTitle: p.campaign.title,
    campaignSlug: p.campaign.slug,
    amountCents: Number(p.amount_cents),
  };
}
