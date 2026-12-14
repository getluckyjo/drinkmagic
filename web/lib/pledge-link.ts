/**
 * What a pledge confirmation link should do, from the pledge row. Shared by the confirm page
 * and the confirm action so they always agree: a pledge that already counts is "confirmed"
 * even after its link expires.
 */
export type PledgeLinkState = "invalid" | "confirmed" | "expired" | "pending";

export interface PledgeLinkRow {
  confirmed_at: string | null;
  cancelled_at: string | null;
  confirm_token_expires_at: string | null;
}

export function pledgeLinkState(row: PledgeLinkRow | null, now: number = Date.now()): PledgeLinkState {
  if (!row || row.cancelled_at) return "invalid";
  if (row.confirmed_at) return "confirmed";
  const expires = row.confirm_token_expires_at ? new Date(row.confirm_token_expires_at).getTime() : NaN;
  if (!Number.isFinite(expires) || expires < now) return "expired";
  return "pending";
}
