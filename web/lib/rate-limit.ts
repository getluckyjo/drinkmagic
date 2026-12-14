import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { config, databaseConnected } from "@/lib/config";
import { adminDb } from "@/lib/supabase";
import { clientIp, LIMITS, MemoryWindow, type LimitName } from "@/lib/rate-window";

const memory = new MemoryWindow();

/**
 * Counts one attempt at a form from this visitor and says whether to allow it. With Supabase
 * linked the count is shared across servers (hit_rate_limit in the hardening migration);
 * otherwise it is per server instance. Only a hash of the address is stored, salted with the
 * secret key so it can't be reversed by trying every address.
 */
export async function allowRequest(name: LimitName): Promise<boolean> {
  const limit = LIMITS[name];
  const ip = clientIp(await headers());
  const key = createHash("sha256")
    .update(`${name}:${ip}:${config.supabaseSecretKey ?? "preview"}`)
    .digest("hex");

  if (databaseConnected()) {
    const { data, error } = await adminDb().rpc("hit_rate_limit", {
      p_key: key,
      p_max: limit.max,
      p_window_seconds: limit.windowSeconds,
    });
    if (!error) return data !== false;
    // Never turn people away because the limiter itself failed; fall back to memory.
    console.error(`[rate-limit] ${name}: ${error.message}`);
  }
  return memory.hit(key, limit);
}

export const TOO_MANY = "Too many tries from your connection. Wait a few minutes and try again.";
