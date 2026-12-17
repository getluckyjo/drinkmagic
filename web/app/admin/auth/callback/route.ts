import { NextResponse, type NextRequest } from "next/server";
import { authClient, isReviewer } from "@/lib/admin-auth";
import { databaseConnected } from "@/lib/config";

// The magic link lands here with a one-time code. Swap it for a session, then go to the
// dashboard. Anyone who isn't a reviewer is signed straight out again.
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const fail = NextResponse.redirect(new URL("/admin/sign-in?error=link", request.url));
  if (!code || !databaseConnected()) return fail;

  const supabase = await authClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !isReviewer(data.user?.email)) {
    if (!error) await supabase.auth.signOut();
    return fail;
  }
  return NextResponse.redirect(new URL("/admin", request.url));
}
