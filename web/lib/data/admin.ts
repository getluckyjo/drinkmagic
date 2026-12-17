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
}

export interface CampaignRow {
  slug: string;
  title: string;
  status: string;
  orgName: string;
  raisedCents: number;
  backerCount: number;
}

export interface Dashboard {
  isExample: boolean;
  gates: Gates;
  applications: ApplicationRow[];
  campaigns: CampaignRow[];
}

const EXAMPLE: Dashboard = {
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
    },
  ],
  campaigns: [],
};

/* eslint-disable @typescript-eslint/no-explicit-any */
export async function getDashboard(): Promise<Dashboard> {
  if (!databaseConnected()) return EXAMPLE;
  const db = adminDb();
  const [gates, apps, camps] = await Promise.all([
    db.rpc("beta_gates"),
    db
      .from("applications")
      .select("id, created_at, status, legal_name, nonprofit_type, org_state, campaign_title, contact_name, contact_email")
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
