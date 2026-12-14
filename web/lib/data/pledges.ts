import "server-only";
import { databaseConnected } from "@/lib/config";
import { adminDb } from "@/lib/supabase";
import { pledgeLinkState } from "@/lib/pledge-link";
import { hashToken } from "@/lib/tokens";

export interface PendingPledge {
  amountCents: number;
  campaignTitle: string;
  orgName: string;
  confirmed: boolean;
  expired: boolean;
}

/** Looks up a pledge from the token in a confirmation link. Never cached. */
export async function findPledgeByToken(token: string): Promise<PendingPledge | null> {
  if (!databaseConnected() || token.length > 200) return null;
  const { data } = await adminDb()
    .from("pledges")
    .select(
      "amount_cents, confirmed_at, cancelled_at, confirm_token_expires_at, campaign:campaigns ( title, organization:organizations ( display_name ) )",
    )
    .eq("confirm_token_hash", hashToken(token))
    .maybeSingle();
  /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
  const p = data as any;
  const link = pledgeLinkState(p);
  if (link === "invalid") return null;
  return {
    amountCents: Number(p.amount_cents),
    campaignTitle: p.campaign.title,
    orgName: p.campaign.organization.display_name,
    confirmed: link === "confirmed",
    expired: link === "expired",
  };
}
