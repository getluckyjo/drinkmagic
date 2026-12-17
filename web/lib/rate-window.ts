// The parts of rate limiting that need no server: which address a request came from, and a
// fixed-window counter kept in memory. Tested in tests/rate-limit.test.mjs.

export interface Limit {
  /** Most attempts allowed in one window. */
  max: number;
  /** Window length in seconds. */
  windowSeconds: number;
}

/** Limits per form, per visitor. Generous enough that a real person never meets them. */
export const LIMITS = {
  pledge: { max: 10, windowSeconds: 10 * 60 },
  confirm: { max: 20, windowSeconds: 10 * 60 },
  apply: { max: 5, windowSeconds: 60 * 60 },
  signIn: { max: 5, windowSeconds: 15 * 60 },
  preferences: { max: 30, windowSeconds: 10 * 60 },
} as const satisfies Record<string, Limit>;

export type LimitName = keyof typeof LIMITS;

/** The visitor's address. Vercel sets x-forwarded-for to the client address itself. */
export function clientIp(h: { get(name: string): string | null }): string {
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || h.get("x-real-ip")?.trim() || "unknown";
}

/** A fixed-window counter in memory. Used in preview mode and if the database can't be reached. */
export class MemoryWindow {
  private hits = new Map<string, { start: number; count: number }>();

  hit(key: string, limit: Limit, now: number = Date.now()): boolean {
    const windowMs = limit.windowSeconds * 1000;
    const entry = this.hits.get(key);
    if (!entry || now - entry.start >= windowMs) {
      this.hits.set(key, { start: now, count: 1 });
      this.prune(now, windowMs);
      return 1 <= limit.max;
    }
    entry.count += 1;
    return entry.count <= limit.max;
  }

  /** Keeps memory bounded on a long-lived server. */
  private prune(now: number, windowMs: number) {
    if (this.hits.size < 10_000) return;
    for (const [k, v] of this.hits) if (now - v.start >= windowMs) this.hits.delete(k);
  }
}
