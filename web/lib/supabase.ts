import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { config } from "@/lib/config";

const options = { auth: { persistSession: false, autoRefreshToken: false } } as const;

/** Reads with the public key, so row-level security decides what is visible. */
export function publicDb(): SupabaseClient {
  if (!config.supabaseUrl || !config.supabasePublicKey) throw new Error("Supabase is not linked");
  return createClient(config.supabaseUrl, config.supabasePublicKey, options);
}

/** Writes with the secret key. Server actions only, after validating input. */
export function adminDb(): SupabaseClient {
  if (!config.supabaseUrl || !config.supabaseSecretKey) throw new Error("Supabase is not linked");
  return createClient(config.supabaseUrl, config.supabaseSecretKey, options);
}
