// Run with: npm test (Node strips the TypeScript types itself).
import test from "node:test";
import assert from "node:assert/strict";
import {
  platformFeeCents,
  totalPlatformFeeCents,
  cardFeeCents,
  giftBreakdown,
} from "../lib/fees.ts";

test("a $50 gift on a new campaign: $2.50 fee, $45.75 reaches the campaign", () => {
  const b = giftBreakdown(5000);
  assert.equal(b.platformFeeCents, 250);
  assert.equal(b.cardFeeCents, 175);
  assert.equal(b.toCampaignCents, 4575);
});

test("tiers apply to the campaign total, like tax brackets", () => {
  assert.equal(totalPlatformFeeCents(5_000_000), 250_000); // 5% of $50k
  assert.equal(totalPlatformFeeCents(25_000_000), 250_000 + 600_000); // + 3% of $200k
  assert.equal(totalPlatformFeeCents(35_000_000), 850_000 + 100_000); // + 1% of $100k
});

test("a gift that crosses $50k is split across two tiers", () => {
  // $100 gift when $49,950 is already raised: $50 at 5% + $50 at 3%.
  assert.equal(platformFeeCents(10_000, 4_995_000), 250 + 150);
});

test("a gift above $250k pays 1%", () => {
  assert.equal(platformFeeCents(10_000, 30_000_000), 100);
});

test("fees on gifts add up to the fee on the total", () => {
  let raised = 0;
  let fees = 0;
  for (const gift of [2_500_000, 3_000_000, 19_000_000, 1_000_000]) {
    fees += platformFeeCents(gift, raised);
    raised += gift;
  }
  assert.equal(fees, totalPlatformFeeCents(raised));
});

test("zero and negative amounts cost nothing", () => {
  assert.equal(platformFeeCents(0), 0);
  assert.equal(platformFeeCents(-100), 0);
  assert.equal(cardFeeCents(0), 0);
});
