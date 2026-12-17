import "server-only";

// Everything LOBY reads from the environment, in one place. The site runs without any of it:
// with no database it shows example campaigns and pledge forms in preview mode (nothing saved),
// and with no email key it skips sending.

const env = (...names: string[]) => {
  for (const n of names) {
    const v = process.env[n];
    if (v && v.trim()) return v.trim();
  }
  return undefined;
};

export const config = {
  supabaseUrl: env("SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_URL"),
  /** Public key: reads go through row-level security. */
  supabasePublicKey: env(
    "SUPABASE_PUBLISHABLE_KEY",
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    "SUPABASE_ANON_KEY",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  ),
  /** Secret key: server-side writes only. Never sent to the browser. */
  supabaseSecretKey: env("SUPABASE_SECRET_KEY", "SUPABASE_SERVICE_ROLE_KEY"),
  resendApiKey: env("RESEND_API_KEY"),
  emailFrom: env("EMAIL_FROM") ?? "LOBY <hello@joinloby.com>",
  emailReplyTo: env("EMAIL_REPLY_TO"),
  adminEmail: env("ADMIN_EMAIL"),
  /**
   * Reviewers who may sign in to /admin, comma separated. Falls back to ADMIN_EMAIL so the
   * person who gets application alerts can always see the dashboard.
   */
  reviewerEmails: (env("ADMIN_EMAILS", "ADMIN_EMAIL") ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean),
  turnstileSecret: env("TURNSTILE_SECRET_KEY"),
  /**
   * Signs the links in backers' emails (preferences, unsubscribe). Optional: without it, a key
   * is derived from the Supabase secret key, so rotating that key retires old links.
   */
  emailLinkSecret: env("EMAIL_LINK_SECRET"),
  /** LOBY's postal address, printed at the foot of every email once set. */
  postalAddress: env("EMAIL_POSTAL_ADDRESS"),
  /**
   * States where LOBY has registered as a charitable fundraising platform, e.g. "CA,HI".
   * Until a state is listed, backers there can't pledge to 501(c)(3) campaigns.
   */
  platformRegisteredStates: (env("PLATFORM_REGISTERED_STATES") ?? "")
    .split(",")
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean),
  siteUrl:
    env("NEXT_PUBLIC_SITE_URL") ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000"),
};

/** True once Supabase is linked with both keys. Until then the site runs in preview mode. */
export function databaseConnected(): boolean {
  return Boolean(config.supabaseUrl && config.supabasePublicKey && config.supabaseSecretKey);
}
