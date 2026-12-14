// LOBY's fee schedule for the US launch (decided 14 Dec 2026).
// Tiered like tax brackets, on what each campaign has raised in total:
// 5% on the first $50k, 3% from $50k to $250k, 1% above.
// Pure functions in cents, with no imports, so tests can run them directly in Node.

export interface FeeTier {
  upToCents: number;
  rate: number;
}

export const FEE_TIERS: readonly FeeTier[] = [
  { upToCents: 5_000_000, rate: 0.05 },
  { upToCents: 25_000_000, rate: 0.03 },
  { upToCents: Number.POSITIVE_INFINITY, rate: 0.01 },
];

// Stripe's standard US card price. It is charged on the nonprofit's own Stripe
// account at cost; eligible 501(c)(3)s can apply for a lower rate.
export const CARD_RATE = 0.029;
export const CARD_FIXED_CENTS = 30;

/** LOBY's fee on one gift, given how much the campaign had raised before it. */
export function platformFeeCents(amountCents: number, raisedBeforeCents = 0): number {
  if (amountCents <= 0) return 0;
  let fee = 0;
  let floor = 0;
  let start = Math.max(0, raisedBeforeCents);
  const end = start + amountCents;
  for (const tier of FEE_TIERS) {
    const lo = Math.max(start, floor);
    const hi = Math.min(end, tier.upToCents);
    if (hi > lo) fee += (hi - lo) * tier.rate;
    floor = tier.upToCents;
    if (end <= tier.upToCents) break;
    start = Math.max(start, floor);
  }
  return Math.round(fee);
}

/** LOBY's total fee on everything a campaign has raised. */
export function totalPlatformFeeCents(raisedCents: number): number {
  return platformFeeCents(raisedCents, 0);
}

/** Estimated card processing on one gift. */
export function cardFeeCents(amountCents: number): number {
  if (amountCents <= 0) return 0;
  return Math.round(amountCents * CARD_RATE + CARD_FIXED_CENTS);
}

export interface GiftBreakdown {
  amountCents: number;
  platformFeeCents: number;
  cardFeeCents: number;
  toCampaignCents: number;
}

/** What reaches the campaign from one gift. */
export function giftBreakdown(amountCents: number, raisedBeforeCents = 0): GiftBreakdown {
  const platform = platformFeeCents(amountCents, raisedBeforeCents);
  const card = cardFeeCents(amountCents);
  return {
    amountCents,
    platformFeeCents: platform,
    cardFeeCents: card,
    toCampaignCents: Math.max(0, amountCents - platform - card),
  };
}
