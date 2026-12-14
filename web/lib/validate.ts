import { US_STATES } from "@/lib/format";

// Small, explicit validators for form input. Every server action re-validates everything.

export function text(fd: FormData, name: string, max = 500): string {
  const v = fd.get(name);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export function checked(fd: FormData, name: string): boolean {
  return fd.get(name) === "on";
}

export function isEmail(v: string): boolean {
  return v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
}

export function isState(v: string): boolean {
  return US_STATES.some(([code]) => code === v);
}

/** "25", "$25", "25.50" or "1,000" to cents. Null if it isn't a positive amount. */
export function dollarsToCents(v: string): number | null {
  const clean = v.replace(/[$,\s]/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return null;
  const cents = Math.round(Number(clean) * 100);
  return cents > 0 ? cents : null;
}

/** "123456789" or "12-3456789" to "12-3456789". Null if it isn't nine digits. */
export function normalizeEin(v: string): string | null {
  const digits = v.replace(/\D/g, "");
  return digits.length === 9 ? `${digits.slice(0, 2)}-${digits.slice(2)}` : null;
}

export function isUrl(v: string): boolean {
  try {
    const u = new URL(v.startsWith("http") ? v : `https://${v}`);
    return u.hostname.includes(".");
  } catch {
    return false;
  }
}
