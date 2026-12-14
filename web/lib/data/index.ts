import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { databaseConnected } from "@/lib/config";
import { EXAMPLE_CAMPAIGNS } from "@/lib/data/examples";
import { dbGetCampaign, dbLedger, dbListCampaigns, dbPlatformTotals } from "@/lib/data/db";
import type { Campaign, LedgerEntry, PlatformTotals } from "@/lib/types";

// The one place pages get data from. Database reads are cached for a minute and tagged, so a
// confirmed pledge can refresh them at once (see app/actions).

export const TAGS = {
  campaigns: "campaigns",
  campaign: (slug: string) => `campaign:${slug}`,
  totals: "totals",
  ledger: "ledger",
} as const;

export function isPreview(): boolean {
  return !databaseConnected();
}

export function listExamples(): Campaign[] {
  return EXAMPLE_CAMPAIGNS;
}

/** Real campaigns that are public (open, funded, closed or reporting). */
export async function listCampaigns(): Promise<Campaign[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.campaigns);
  if (!databaseConnected()) return [];
  return dbListCampaigns();
}

export async function getCampaign(slug: string): Promise<Campaign | null> {
  const example = EXAMPLE_CAMPAIGNS.find((c) => c.slug === slug);
  if (example) return example;
  return getDbCampaign(slug);
}

async function getDbCampaign(slug: string): Promise<Campaign | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.campaigns, TAGS.campaign(slug));
  if (!databaseConnected()) return null;
  return dbGetCampaign(slug);
}

/** Totals across real campaigns. Null in preview mode, so nothing is invented. */
export async function getPlatformTotals(): Promise<PlatformTotals | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.totals);
  if (!databaseConnected()) return null;
  return dbPlatformTotals();
}

/** LOBY's own books. Null in preview mode. */
export async function getLedger(): Promise<LedgerEntry[] | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.ledger);
  if (!databaseConnected()) return null;
  return dbLedger();
}
