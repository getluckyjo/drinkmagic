import "server-only";
import { config } from "@/lib/config";

/**
 * Checks the Cloudflare Turnstile token sent with a form. Without TURNSTILE_SECRET_KEY
 * (local development and preview) it passes; set both Turnstile keys in production.
 */
export async function verifyHuman(token: string | null): Promise<boolean> {
  if (!config.turnstileSecret) return true;
  if (!token) return false;
  const body = new URLSearchParams({ secret: config.turnstileSecret, response: token });
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
    });
    const json = (await res.json()) as { success?: boolean };
    return json.success === true;
  } catch {
    return false;
  }
}
