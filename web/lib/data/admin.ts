import "server-only";
import { databaseConnected } from "@/lib/config";
import { adminDb } from "@/lib/supabase";

// Figures for the reviewer dashboard. Read with the secret key, so only call this after
// currentReviewer() has confirmed who is asking.

export const GATE_TARGETS = { backers: 3000, pledgedCents: 25_000_00, orgs: 3 } as const;

export interface Gates {
  confirmedBackers: number;
  confirmedBackers7d: number;
  pledgedCents: number;
  confirmedPledges: number;
  unconfirmedPledges: number;
  newsSubscribers: number;
  applyingOrgs: number;
  applications: number;
}

export interface ApplicationRow {
  id: string;
  createdAt: string;
  status: string;
  legalName: string;
  nonprofitType: "501c3" | "501c4";
  orgState: string;
  campaignTitle: string;
  contactName: string;
  contactEmail: string;
  contactRole: string;
  contactPhone: string | null;
  ein: string;
  website: string | null;
  level: string;
  jurisdiction: string;
  theChange: string;
  whyNow: string;
  budgetCents: number;
  timeline: string;
  advocacyBy: string;
}

export interface CampaignRow {
  slug: string;
  title: string;
  status: string;
  orgName: string;
  raisedCents: number;
  backerCount: number;
}

export const APPLICATION_STATUSES = [
  "new", "in_review", "call_booked", "approved", "declined", "withdrawn",
] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export interface Dashboard {
  isExample: boolean;
  loadedAt: string;
  gates: Gates;
  applications: ApplicationRow[];
  campaigns: CampaignRow[];
}

const EXAMPLE: Omit<Dashboard, "loadedAt"> = {
  isExample: true,
  gates: {
    confirmedBackers: 1240,
    confirmedBackers7d: 310,
    pledgedCents: 9_870_00,
    confirmedPledges: 1388,
    unconfirmedPledges: 212,
    newsSubscribers: 640,
    applyingOrgs: 2,
    applications: 2,
  },
  applications: [
    {
      id: "example-1",
      createdAt: "2026-12-15T15:04:00Z",
      status: "new",
      legalName: "Example River Trust",
      nonprofitType: "501c3",
      orgState: "OR",
      campaignTitle: "Fund the river clean-up bill",
      contactName: "Sam Example",
      contactEmail: "sam@example.org",
      contactRole: "Executive director",
      contactPhone: null,
      ein: "12-3456789",
      website: "example.org",
      level: "state",
      jurisdiction: "Oregon Legislature",
      theChange: "Pass the river clean-up bill so the state funds testing and repair of the worst sites.",
      whyNow: "The bill has a hearing in February and needs public testimony and a lobbyist in Salem.",
      budgetCents: 60_000_00,
      timeline: "January to June 2027",
      advocacyBy: "registered_lobbyist",
    },
    {
      id: "example-2",
      createdAt: "2026-12-14T10:30:00Z",
      status: "call_booked",
      legalName: "Example Housing Action",
      nonprofitType: "501c4",
      orgState: "AZ",
      campaignTitle: "Allow homes near transit",
      contactName: "Alex Example",
      contactEmail: "alex@example.org",
      contactRole: "Policy lead",
      contactPhone: "+1 602 555 0100",
      ein: "98-7654321",
      website: null,
      level: "local",
      jurisdiction: "Phoenix City Council",
      theChange: "Allow homes near transit stops by changing the zoning code.",
      whyNow: "The council votes on the zoning update in March.",
      budgetCents: 35_000_00,
      timeline: "February to April 2027",
      advocacyBy: "in_house",
    },
  ],
  campaigns: [],
};

/* eslint-disable @typescript-eslint/no-explicit-any */
export async function getDashboard(): Promise<Dashboard> {
  const loadedAt = new Date().toISOString();
  if (!databaseConnected()) return { ...EXAMPLE, loadedAt };
  const db = adminDb();
  const [gates, apps, camps] = await Promise.all([
    db.rpc("beta_gates"),
    db
      .from("applications")
      .select(
        "id, created_at, status, legal_name, nonprofit_type, org_state, campaign_title, contact_name, contact_email, " +
          "contact_role, contact_phone, ein, website, level, jurisdiction, the_change, why_now, budget_estimate_cents, timeline, advocacy_by",
      )
      .order("created_at", { ascending: false })
      .limit(50),
    db
      .from("campaigns")
      .select("slug, title, status, raised_cents, backer_count, organization:organizations ( display_name )")
      .order("created_at", { ascending: false }),
  ]);
  for (const r of [gates, apps, camps]) if (r.error) throw new Error(`[admin] ${r.error.message}`);

  const g = gates.data as Record<string, number>;
  return {
    isExample: false,
    loadedAt,
    gates: {
      confirmedBackers: Number(g.confirmed_backers),
      confirmedBackers7d: Number(g.confirmed_backers_7d),
      pledgedCents: Number(g.pledged_cents),
      confirmedPledges: Number(g.confirmed_pledges),
      unconfirmedPledges: Number(g.unconfirmed_pledges),
      newsSubscribers: Number(g.news_subscribers),
      applyingOrgs: Number(g.applying_orgs),
      applications: Number(g.applications),
    },
    applications: (apps.data ?? []).map((a: any) => ({
      id: a.id,
      createdAt: a.created_at,
      status: a.status,
      legalName: a.legal_name,
      nonprofitType: a.nonprofit_type,
      orgState: a.org_state,
      campaignTitle: a.campaign_title,
      contactName: a.contact_name,
      contactEmail: a.contact_email,
      contactRole: a.contact_role,
      contactPhone: a.contact_phone,
      ein: a.ein,
      website: a.website,
      level: a.level,
      jurisdiction: a.jurisdiction,
      theChange: a.the_change,
      whyNow: a.why_now,
      budgetCents: Number(a.budget_estimate_cents),
      timeline: a.timeline,
      advocacyBy: a.advocacy_by,
    })),
    campaigns: (camps.data ?? []).map((c: any) => ({
      slug: c.slug,
      title: c.title,
      status: c.status,
      orgName: c.organization?.display_name ?? "",
      raisedCents: Number(c.raised_cents),
      backerCount: Number(c.backer_count),
    })),
  };
}
