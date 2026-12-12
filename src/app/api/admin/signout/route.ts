import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const reason = request.nextUrl.searchParams.get("reason");
  const message = reason === "not_admin" ? "not_admin" : "auth_unavailable";

  try {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  } catch {
    // Always finish at the generic login page without exposing provider errors.
  }

  const loginUrl = new URL("/admin/login", request.url);
  loginUrl.searchParams.set("error", message);
  return NextResponse.redirect(loginUrl);
}
