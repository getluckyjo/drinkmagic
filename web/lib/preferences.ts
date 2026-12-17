import "server-only";
import { createHmac } from "node:crypto";
import { signBackerLink, verifyBackerLink } from "@/lib/backer-link";
import { config, databaseConnected } from "@/lib/config";
import { adminDb } from "@/lib/supabase";
import type { Preferences } from "@/lib/types";

// Email preferences: the signed links in backers' emails, reading what a backer gets, and
// unsubscribing them from everything. Who gets which email is set out in the email
// preferences migration.

function linkKey(): string {
  if (config.emailLinkSecret) return config.emailLinkSecret;
  if (!config.supabaseSecretKey) return "";
  return createHmac("sha256", config.supabaseSecretKey).update("loby:email-link-key").digest("base64url");
}

/** The backer's id from a link token, or null if the token isn't one LOBY signed. */
export function backerIdFromToken(token: string): string | null {
  return databaseConnected() ? verifyBackerLink(token, linkKey()) : null;
}

/** The page where a backer changes what we email them or cancels a pledge. */
export function preferencesUrl(backerId: string): string {
  return `${config.siteUrl}/preferences?token=${signBackerLink(backerId, linkKey())}`;
}

/** The one-click unsubscribe address for the List-Unsubscribe header (RFC 8058). */
export function unsubscribeUrl(backerId: string): string {
  return `${config.siteUrl}/api/unsubscribe?token=${signBackerLink(backerId, linkKey())}`;
}

interface PledgeRow {
  id: string;
  amount_cents: number | string;
  confirmed_at: string | null;
  updates_opt_out_at: string | null;
  campaign: { slug: string; title: string; organization: { display_name: string } | null } | null;
}

export async function loadPreferences(backerId: string): Promise<Preferences | null> {
  const db = adminDb();
  const { data: backer, error } = await db
    .from("backers")
    .select("id, email, news_opt_in, unsubscribed_at")
    .eq("id", backerId)
    .maybeSingle();
  if (error) throw new Error("Could not load email preferences");
  if (!backer) return null;

  const { data: rows, error: pledgeError } = await db
    .from("pledges")
    .select(
      "id, amount_cents, confirmed_at, updates_opt_out_at, campaign:campaigns ( slug, title, organization:organizations ( display_name ) )",
    )
    .eq("backer_id", backerId)
    .is("cancelled_at", null)
    .order("created_at", { ascending: true });
  if (pledgeError) throw new Error("Could not load email preferences");

  return {
    email: backer.email,
    newsOn: Boolean(backer.news_opt_in) && !backer.unsubscribed_at,
    unsubscribed: Boolean(backer.unsubscribed_at),
    pledges: ((rows ?? []) as unknown as PledgeRow[]).map((r) => ({
      id: r.id,
      amountCents: Number(r.amount_cents),
      confirmed: Boolean(r.confirmed_at),
      campaignTitle: r.campaign?.title ?? "A campaign",
      campaignSlug: r.campaign?.slug ?? "",
      orgName: r.campaign?.organization?.display_name ?? "",
      updatesOn: !r.updates_opt_out_at && !backer.unsubscribed_at,
    })),
  };
}

/** Stops every email except receipts and notices about the backer's pledges or gifts. */
export async function unsubscribeAll(backerId: string): Promise<void> {
  const now = new Date().toISOString();
  const db = adminDb();
  const [a, b] = await Promise.all([
    db.from("backers").update({ unsubscribed_at: now, news_opt_in: false }).eq("id", backerId),
    db
      .from("pledges")
      .update({ updates_opt_out_at: now })
      .eq("backer_id", backerId)
      .is("updates_opt_out_at", null),
  ]);
  if (a.error || b.error) throw new Error("Could not unsubscribe");
}
