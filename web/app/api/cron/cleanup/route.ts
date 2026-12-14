import { timingSafeEqual } from "node:crypto";
import { databaseConnected } from "@/lib/config";
import { adminDb } from "@/lib/supabase";

/**
 * Daily clean-up, run by Vercel Cron (vercel.json). Deletes pledges never confirmed within
 * 30 days, as the privacy notice promises, plus backers left with nothing and old rate-limit
 * rows (purge_expired_data in the hardening migration). Vercel sends CRON_SECRET as a bearer
 * token; anything else is refused.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  const given = request.headers.get("authorization") ?? "";
  const expected = `Bearer ${secret}`;
  const ok =
    Boolean(secret) &&
    given.length === expected.length &&
    timingSafeEqual(Buffer.from(given), Buffer.from(expected));
  if (!ok) return new Response("Unauthorized", { status: 401 });

  if (!databaseConnected()) return Response.json({ skipped: "Supabase is not linked" });

  const { data, error } = await adminDb().rpc("purge_expired_data");
  if (error) {
    console.error(`[cleanup] failed: ${error.message}`);
    return Response.json({ error: "Clean-up failed" }, { status: 500 });
  }
  console.info(`[cleanup] deleted ${JSON.stringify(data)}`);
  return Response.json({ deleted: data });
}
