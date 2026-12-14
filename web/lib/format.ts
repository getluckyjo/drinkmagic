const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
const usdCents = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const dateFmt = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});
const monthFmt = new Intl.DateTimeFormat("en-US", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/** $1,234 (whole dollars) or $1,234.56 with cents: true. */
export function money(cents: number, opts: { cents?: boolean } = {}): string {
  return opts.cents ? usdCents.format(cents / 100) : usd.format(Math.round(cents / 100));
}

/** "March 31, 2027" from an ISO date. */
export function date(iso: string): string {
  return dateFmt.format(new Date(`${iso.slice(0, 10)}T00:00:00Z`));
}

/** "Mar 2027" from an ISO date. */
export function month(iso: string): string {
  return monthFmt.format(new Date(`${iso.slice(0, 10)}T00:00:00Z`));
}

export function percent(part: number, whole: number): number {
  if (whole <= 0) return 0;
  return Math.min(100, Math.round((part / whole) * 100));
}

export const NONPROFIT_LABEL = { "501c3": "501(c)(3)", "501c4": "501(c)(4)" } as const;

export const DEDUCTIBILITY = {
  "501c3": "Gifts are tax-deductible as the law allows.",
  "501c4": "Gifts are not tax-deductible as charitable contributions.",
} as const;

export const CATEGORY_LABEL = {
  research: "Research",
  legal: "Legal",
  lobbying: "Lobbying",
  public_awareness: "Public awareness",
  organizing: "Organizing",
  operations: "Operations",
} as const;

export const MILESTONE_LABEL = {
  planned: "Planned",
  in_progress: "In progress",
  done: "Done",
  missed: "Missed",
  changed: "Changed",
} as const;

export const STATUS_LABEL = {
  live: "Open",
  funded: "Funded",
  closed: "Closed",
  reporting: "Reporting",
  completed: "Completed",
  paused: "Paused",
  cancelled: "Cancelled",
} as const;

export const UPDATE_LABEL = {
  news: "Update",
  milestone_report: "Milestone report",
  budget_change: "Budget change",
  final_report: "Final report",
} as const;

export const US_STATES: ReadonlyArray<readonly [string, string]> = [
  ["AL", "Alabama"], ["AK", "Alaska"], ["AZ", "Arizona"], ["AR", "Arkansas"],
  ["CA", "California"], ["CO", "Colorado"], ["CT", "Connecticut"], ["DE", "Delaware"],
  ["DC", "District of Columbia"], ["FL", "Florida"], ["GA", "Georgia"], ["HI", "Hawaii"],
  ["ID", "Idaho"], ["IL", "Illinois"], ["IN", "Indiana"], ["IA", "Iowa"], ["KS", "Kansas"],
  ["KY", "Kentucky"], ["LA", "Louisiana"], ["ME", "Maine"], ["MD", "Maryland"],
  ["MA", "Massachusetts"], ["MI", "Michigan"], ["MN", "Minnesota"], ["MS", "Mississippi"],
  ["MO", "Missouri"], ["MT", "Montana"], ["NE", "Nebraska"], ["NV", "Nevada"],
  ["NH", "New Hampshire"], ["NJ", "New Jersey"], ["NM", "New Mexico"], ["NY", "New York"],
  ["NC", "North Carolina"], ["ND", "North Dakota"], ["OH", "Ohio"], ["OK", "Oklahoma"],
  ["OR", "Oregon"], ["PA", "Pennsylvania"], ["RI", "Rhode Island"], ["SC", "South Carolina"],
  ["SD", "South Dakota"], ["TN", "Tennessee"], ["TX", "Texas"], ["UT", "Utah"],
  ["VT", "Vermont"], ["VA", "Virginia"], ["WA", "Washington"], ["WV", "West Virginia"],
  ["WI", "Wisconsin"], ["WY", "Wyoming"], ["PR", "Puerto Rico"], ["GU", "Guam"],
  ["VI", "U.S. Virgin Islands"], ["AS", "American Samoa"], ["MP", "Northern Mariana Islands"],
];
