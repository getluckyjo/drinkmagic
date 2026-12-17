import { backerIdFromToken, unsubscribeAll } from "@/lib/preferences";

/**
 * One-click unsubscribe (RFC 8058). Mail apps POST here from the List-Unsubscribe header on
 * our emails; the signed token in the address says who. A GET, from a person or a link
 * scanner, changes nothing: it opens the preferences page instead.
 */
export async function POST(request: Request) {
  const token = new URL(request.url).searchParams.get("token") ?? "";
  const backerId = backerIdFromToken(token);
  if (!backerId) return new Response("This link isn’t valid.", { status: 400 });
  await unsubscribeAll(backerId);
  return new Response("You’re unsubscribed.", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const token = url.searchParams.get("token") ?? "";
  return Response.redirect(new URL(`/preferences?token=${encodeURIComponent(token)}`, url), 303);
}
