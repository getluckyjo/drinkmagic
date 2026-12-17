import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { config, databaseConnected } from "@/lib/config";

// Reviewer sign-in for /admin: Supabase Auth magic links, limited to the ADMIN_EMAILS list.
// The session lives in cookies scoped to this site; proxy.ts refreshes it on /admin requests.

/** Supabase Auth client bound to this request's cookies. Only for sign-in and sessions. */
export async function authClient() {
  if (!config.supabaseUrl || !config.supabasePublicKey) throw new Error("Supabase is not linked");
  const store = await cookies();
  return createServerClient(config.supabaseUrl, config.supabasePublicKey, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          for (const { name, value, options } of list) store.set(name, value, options);
        } catch {
          // Pages can't set cookies; proxy.ts and the server actions do it instead.
        }
      },
    },
  });
}

export function isReviewer(email: string | null | undefined): boolean {
  return Boolean(email && config.reviewerEmails.includes(email.trim().toLowerCase()));
}

/**
 * The signed-in reviewer's email, or null. getUser() checks the token with Supabase rather
 * than trusting the cookie, and the allowlist is checked on every request, so removing an
 * address from ADMIN_EMAILS locks that person out at once.
 */
export async function currentReviewer(): Promise<string | null> {
  if (!databaseConnected()) return null;
  const { data, error } = await (await authClient()).auth.getUser();
  if (error || !data.user?.email) return null;
  return isReviewer(data.user.email) ? data.user.email.toLowerCase() : null;
}
