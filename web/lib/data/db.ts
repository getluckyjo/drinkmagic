import "server-only";
import { publicDb } from "@/lib/supabase";
import type { Campaign, LedgerEntry, PlatformTotals } from "@/lib/types";

// Maps the database (snake_case, see supabase/migrations) to the domain types.
// Only columns granted to the public role are selected.

const CAMPAIGN_COLUMNS = `
  id, slug, status, funding_mode, title, ask, summary, the_change, why_now, level,
  jurisdiction, issues, recipient_confirmed, raised_cents, backer_count, published_on, ends_on,
  organization:organizations ( legal_name, display_name, ein, nonprofit_type, website, state, irs_verified_on ),
  people:campaign_people ( name, role, bio, registered_lobbyist, position ),
  budget:budget_lines ( id, position, title, description, category, amount_cents, tier ),
  milestones ( id, position, title, deliverable, due_on, status, evidence_url, reported_on ),
  updates:campaign_updates ( id, kind, title, body, author_name, published_on, milestone_id ),
  spend:spend_entries ( id, budget_line_id, description, amount_cents, spent_on, evidence_url )
`;

/* eslint-disable @typescript-eslint/no-explicit-any */
function toCampaign(r: any): Campaign {
  const budget = (r.budget ?? [])
    .map((b: any) => ({
      id: b.id,
      position: b.position,
      title: b.title,
      description: b.description,
      category: b.category,
      amountCents: Number(b.amount_cents),
      tier: b.tier,
    }))
    .sort((a: any, b: any) => a.position - b.position);
  const total = (tier: string) =>
    budget.filter((b: any) => b.tier === tier).reduce((t: number, b: any) => t + b.amountCents, 0);
  const org = r.organization ?? {};
  return {
    id: r.id,
    slug: r.slug,
    isExample: false,
    status: r.status,
    fundingMode: r.funding_mode,
    title: r.title,
    ask: r.ask,
    summary: r.summary,
    theChange: r.the_change,
    whyNow: r.why_now,
    level: r.level,
    jurisdiction: r.jurisdiction,
    issues: r.issues ?? [],
    organization: {
      legalName: org.legal_name,
      displayName: org.display_name,
      ein: org.ein,
      nonprofitType: org.nonprofit_type,
      website: org.website,
      state: org.state,
      irsVerifiedOn: org.irs_verified_on,
    },
    recipientConfirmed: r.recipient_confirmed,
    people: (r.people ?? [])
      .sort((a: any, b: any) => a.position - b.position)
      .map((p: any) => ({
        name: p.name,
        role: p.role,
        bio: p.bio,
        registeredLobbyist: p.registered_lobbyist,
      })),
    budget,
    milestones: (r.milestones ?? [])
      .map((m: any) => ({
        id: m.id,
        position: m.position,
        title: m.title,
        deliverable: m.deliverable,
        dueOn: m.due_on,
        status: m.status,
        evidenceUrl: m.evidence_url,
        reportedOn: m.reported_on,
      }))
      .sort((a: any, b: any) => a.position - b.position),
    updates: (r.updates ?? [])
      .map((u: any) => ({
        id: u.id,
        kind: u.kind,
        title: u.title,
        body: u.body,
        authorName: u.author_name,
        publishedOn: u.published_on,
        milestoneId: u.milestone_id,
      }))
      .sort((a: any, b: any) => (a.publishedOn < b.publishedOn ? 1 : -1)),
    spend: (r.spend ?? []).map((s: any) => ({
      id: s.id,
      budgetLineId: s.budget_line_id,
      description: s.description,
      amountCents: Number(s.amount_cents),
      spentOn: s.spent_on,
      evidenceUrl: s.evidence_url,
    })),
    goalCents: total("core"),
    stretchCents: total("stretch"),
    raisedCents: Number(r.raised_cents ?? 0),
    backerCount: Number(r.backer_count ?? 0),
    publishedOn: r.published_on,
    endsOn: r.ends_on,
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

export async function dbListCampaigns(): Promise<Campaign[]> {
  const { data, error } = await publicDb()
    .from("campaigns")
    .select(CAMPAIGN_COLUMNS)
    .order("published_on", { ascending: false });
  if (error) throw new Error(`Could not load campaigns: ${error.message}`);
  return (data ?? []).map(toCampaign);
}

export async function dbGetCampaign(slug: string): Promise<Campaign | null> {
  const { data, error } = await publicDb()
    .from("campaigns")
    .select(CAMPAIGN_COLUMNS)
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error(`Could not load campaign: ${error.message}`);
  return data ? toCampaign(data) : null;
}

export async function dbPlatformTotals(): Promise<PlatformTotals> {
  const { data, error } = await publicDb()
    .from("campaigns")
    .select("status, funding_mode, raised_cents, backer_count");
  if (error) throw new Error(`Could not load totals: ${error.message}`);
  const rows = data ?? [];
  return {
    liveCampaigns: rows.filter((r) => r.status === "live").length,
    // A person backing two campaigns counts twice here; the backers view dedupes.
    confirmedBackers: await dbConfirmedBackers(),
    pledgedCents: rows
      .filter((r) => r.funding_mode === "pledge")
      .reduce((t, r) => t + Number(r.raised_cents ?? 0), 0),
  };
}

async function dbConfirmedBackers(): Promise<number> {
  const { data, error } = await publicDb().rpc("confirmed_backer_count");
  if (error) throw new Error(`Could not count backers: ${error.message}`);
  return Number(data ?? 0);
}

export async function dbLedger(): Promise<LedgerEntry[]> {
  const { data, error } = await publicDb()
    .from("ledger_entries")
    .select("id, occurred_on, kind, category, description, amount_cents, evidence_url")
    .order("occurred_on", { ascending: false });
  if (error) throw new Error(`Could not load the ledger: ${error.message}`);
  return (data ?? []).map((e) => ({
    id: e.id,
    occurredOn: e.occurred_on,
    kind: e.kind,
    category: e.category,
    description: e.description,
    amountCents: Number(e.amount_cents),
    evidenceUrl: e.evidence_url,
  }));
}
