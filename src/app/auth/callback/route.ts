import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const destination = request.nextUrl.searchParams.get("next") === "/admin/reset-password"
    ? "/admin/reset-password"
    : "/admin/login";

  if (!code) {
    return NextResponse.redirect(new URL("/admin/login?error=reset_link_invalid", request.url));
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      return NextResponse.redirect(new URL("/admin/login?error=reset_link_invalid", request.url));
    }
    return NextResponse.redirect(new URL(destination, request.url));
  } catch {
    return NextResponse.redirect(new URL("/admin/login?error=reset_link_invalid", request.url));
  }
}
