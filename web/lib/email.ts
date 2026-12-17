import "server-only";
import { config, databaseConnected } from "@/lib/config";
import { adminDb } from "@/lib/supabase";

export interface Email {
  to: string;
  subject: string;
  text: string;
  html: string;
  /** Template name, for the email log and frequency limits. */
  template: string;
  backerId?: string;
  campaignId?: string;
  /** One-click unsubscribe address. Mail apps show their own unsubscribe button for it. */
  unsubscribeUrl?: string;
}

/**
 * Sends through Resend's API and records it in email_log. Without RESEND_API_KEY it logs
 * the template name (never the address) and skips sending.
 */
export async function sendEmail(email: Email): Promise<boolean> {
  if (!config.resendApiKey) {
    console.info(`[email] skipped "${email.template}": RESEND_API_KEY is not set`);
    return false;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: config.emailFrom,
      to: [email.to],
      subject: email.subject,
      text: email.text,
      html: email.html,
      ...(config.emailReplyTo ? { reply_to: config.emailReplyTo } : {}),
      ...(email.unsubscribeUrl
        ? {
            headers: {
              "List-Unsubscribe": `<${email.unsubscribeUrl}>`,
              "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
            },
          }
        : {}),
    }),
  });
  if (!res.ok) {
    console.error(`[email] "${email.template}" failed with ${res.status}`);
    return false;
  }
  const { id } = (await res.json().catch(() => ({}))) as { id?: string };
  if (databaseConnected()) {
    await adminDb().from("email_log").insert({
      to_email: email.to,
      backer_id: email.backerId ?? null,
      campaign_id: email.campaignId ?? null,
      template: email.template,
      provider_id: id ?? null,
    });
  }
  return true;
}

/** How many emails went to this address in the last hour. Stops a form being used to spam someone. */
export async function recentEmailCount(to: string): Promise<number> {
  if (!databaseConnected()) return 0;
  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { count } = await adminDb()
    .from("email_log")
    .select("id", { count: "exact", head: true })
    .eq("to_email", to)
    .gte("sent_at", since);
  return count ?? 0;
}
