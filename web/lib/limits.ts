export const PLEDGE_MIN_CENTS = 500;
export const PLEDGE_MAX_CENTS = 1_000_000;
export const PLEDGE_PRESETS_CENTS = [1000, 2500, 5000, 10000] as const;

/** States with charitable fundraising platform laws (research/07): register before soliciting there. */
export const PLATFORM_LAW_STATES = ["CA", "HI"] as const;

// The statements an organization confirms when it applies.
export const ATTESTATIONS = [
  ["registered", "We are a registered 501(c)(3) or 501(c)(4), in good standing with the IRS and our state."],
  ["lawful", "The campaign is lawful advocacy. It does not support or oppose candidates, parties or ballot measures."],
  ["publish", "We will publish a budget, milestones and the people doing the work, and report at least monthly."],
  ["rules", "We have read LOBY's campaign rules and agree to them."],
] as const;
