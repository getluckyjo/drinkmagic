// Domain types for LOBY. The database uses snake_case; lib/data maps it to these.

export type NonprofitType = "501c3" | "501c4";

/** Public lifecycle of a campaign. Drafts and reviews are never public. */
export type CampaignStatus =
  | "live"
  | "funded"
  | "closed"
  | "reporting"
  | "completed"
  | "paused"
  | "cancelled";

/** Beta campaigns collect non-binding pledges; after launch they take gifts. */
export type FundingMode = "pledge" | "gift";

export type Level = "federal" | "state" | "local";

export type BudgetCategory =
  | "research"
  | "legal"
  | "lobbying"
  | "public_awareness"
  | "organizing"
  | "operations";

export type MilestoneStatus = "planned" | "in_progress" | "done" | "missed" | "changed";

export type UpdateKind = "news" | "milestone_report" | "budget_change" | "final_report";

export interface Organization {
  legalName: string;
  displayName: string;
  ein: string;
  nonprofitType: NonprofitType;
  website: string | null;
  state: string;
  /** When LOBY last checked the IRS record. */
  irsVerifiedOn: string | null;
}

export interface Person {
  name: string;
  role: string;
  bio: string | null;
  registeredLobbyist: boolean;
}

export interface BudgetLine {
  id: string;
  position: number;
  title: string;
  description: string;
  category: BudgetCategory;
  amountCents: number;
  /** Core lines make up the goal; stretch lines are funded only after it. */
  tier: "core" | "stretch";
}

export interface Milestone {
  id: string;
  position: number;
  title: string;
  /** What will exist when it's done. Deliverables, never outcomes. */
  deliverable: string;
  dueOn: string;
  status: MilestoneStatus;
  evidenceUrl: string | null;
  reportedOn: string | null;
}

export interface CampaignUpdate {
  id: string;
  kind: UpdateKind;
  title: string;
  body: string;
  authorName: string;
  publishedOn: string;
  milestoneId: string | null;
}

export interface SpendEntry {
  id: string;
  budgetLineId: string;
  description: string;
  amountCents: number;
  spentOn: string;
  evidenceUrl: string | null;
}

export interface Campaign {
  id: string;
  slug: string;
  isExample: boolean;
  status: CampaignStatus;
  fundingMode: FundingMode;
  title: string;
  /** One sentence: "Fund X to do Y." */
  ask: string;
  summary: string;
  theChange: string;
  whyNow: string;
  level: Level;
  jurisdiction: string;
  issues: string[];
  organization: Organization;
  /** False until the nonprofit has agreed in writing to run the campaign. */
  recipientConfirmed: boolean;
  people: Person[];
  budget: BudgetLine[];
  milestones: Milestone[];
  updates: CampaignUpdate[];
  spend: SpendEntry[];
  goalCents: number;
  stretchCents: number;
  /** Confirmed pledges in pledge mode; gifts received in gift mode. */
  raisedCents: number;
  backerCount: number;
  publishedOn: string;
  endsOn: string;
}

export interface PlatformTotals {
  liveCampaigns: number;
  confirmedBackers: number;
  pledgedCents: number;
}

export interface LedgerEntry {
  id: string;
  occurredOn: string;
  kind: "income" | "cost" | "founder_pay";
  category: string;
  description: string;
  amountCents: number;
  evidenceUrl: string | null;
}

/** What a backer sees and changes on their email preferences page. */
export interface PreferencePledge {
  id: string;
  amountCents: number;
  confirmed: boolean;
  campaignTitle: string;
  campaignSlug: string;
  orgName: string;
  /** Gets this campaign's update emails. */
  updatesOn: boolean;
}

export interface Preferences {
  email: string;
  /** Gets LOBY's monthly ledger email. */
  newsOn: boolean;
  /** Unsubscribed from everything except receipts and notices about their pledges or gifts. */
  unsubscribed: boolean;
  pledges: PreferencePledge[];
}
