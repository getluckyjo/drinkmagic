export const PLEDGE_MIN_CENTS = 500;
export const PLEDGE_MAX_CENTS = 1_000_000;
export const PLEDGE_PRESETS_CENTS = [1000, 2500, 5000, 10000] as const;

/** States with charitable fundraising platform laws (research/07): register before soliciting there. */
export const PLATFORM_LAW_STATES = ["CA", "HI"] as const;
