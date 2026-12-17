"use server";

import { updateTag } from "next/cache";
import { TAGS } from "@/lib/data";
import { backerIdFromToken, loadPreferences, unsubscribeAll } from "@/lib/preferences";
import { allowRequest, TOO_MANY } from "@/lib/rate-limit";
import { adminDb } from "@/lib/supabase";
import { text } from "@/lib/validate";
import type { PreferencesState } from "./types";

const INVALID = "This link isn’t valid any more. Use the link at the bottom of a recent email from us.";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** Every button on the email preferences page posts here with an intent. */
export async function updatePreferences(prev: PreferencesState, fd: FormData): Promise<PreferencesState> {
  const backerId = backerIdFromToken(text(fd, "token", 200));
  if (!backerId) return { ...prev, status: "error", message: INVALID };
  if (!(await allowRequest("preferences"))) return { ...prev, status: "error", message: TOO_MANY };

  const intent = text(fd, "intent", 40);
  const pledgeId = text(fd, "pledge", 40).toLowerCase();
  if (intent.startsWith("pledge-") && !UUID.test(pledgeId)) {
    return { ...prev, status: "error", message: "We couldn’t find that pledge." };
  }

  const db = adminDb();
  const now = new Date().toISOString();
  const fail = (): never => {
    throw new Error("Could not save email preferences");
  };
  let message: string;

  switch (intent) {
    case "news-on": {
      const { error } = await db.from("backers").update({ news_opt_in: true, unsubscribed_at: null }).eq("id", backerId);
      if (error) fail();
      message = "Saved. You’ll get LOBY’s monthly ledger.";
      break;
    }
    case "news-off": {
      const { error } = await db.from("backers").update({ news_opt_in: false }).eq("id", backerId);
      if (error) fail();
      message = "Saved. No more monthly ledger emails.";
      break;
    }
    case "pledge-updates-on": {
      const { data, error } = await db
        .from("pledges")
        .update({ updates_opt_out_at: null })
        .eq("id", pledgeId)
        .eq("backer_id", backerId)
        .is("cancelled_at", null)
        .select("id");
      if (error) fail();
      if (!data?.length) return { ...prev, status: "error", message: "We couldn’t find that pledge." };
      const { error: backerError } = await db.from("backers").update({ unsubscribed_at: null }).eq("id", backerId);
      if (backerError) fail();
      message = "Saved. You’ll get this campaign’s updates.";
      break;
    }
    case "pledge-updates-off": {
      const { error } = await db
        .from("pledges")
        .update({ updates_opt_out_at: now })
        .eq("id", pledgeId)
        .eq("backer_id", backerId);
      if (error) fail();
      message = "Saved. No more updates from this campaign.";
      break;
    }
    case "pledge-cancel": {
      // Pledges already turned into gifts can't be cancelled here; gifts are refunded instead.
      const { data, error } = await db
        .from("pledges")
        .update({ cancelled_at: now })
        .eq("id", pledgeId)
        .eq("backer_id", backerId)
        .is("cancelled_at", null)
        .is("converted_at", null)
        .select("campaign_id");
      if (error) fail();
      if (!data?.length) {
        return {
          ...prev,
          status: "error",
          message: "That pledge can’t be cancelled here. Reply to any email from us and we’ll sort it out.",
        };
      }
      const { data: campaign } = await db.from("campaigns").select("slug").eq("id", data[0].campaign_id).maybeSingle();
      updateTag(TAGS.campaigns);
      updateTag(TAGS.totals);
      if (campaign?.slug) updateTag(TAGS.campaign(campaign.slug));
      message = "Your pledge is cancelled. It no longer counts in the campaign’s total.";
      break;
    }
    case "unsubscribe-all": {
      await unsubscribeAll(backerId);
      message = "Done. You’re unsubscribed from everything.";
      break;
    }
    default:
      return { ...prev, status: "error", message: "Something went wrong. Try again." };
  }

  const data = await loadPreferences(backerId);
  if (!data) return { ...prev, status: "error", message: INVALID };
  return { status: "saved", message, data };
}
