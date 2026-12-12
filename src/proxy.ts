import { NextResponse, type NextRequest } from "next/server";
import { updateSupabaseSession } from "@/lib/supabase/proxy";

const publicAdminPaths = new Set([
  "/admin/login",
  "/admin/forgot-password",
  "/admin/reset-password",
]);

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname.replace(/\/$/, "") || "/";
  if (publicAdminPaths.has(pathname)) return NextResponse.next();

  // Server Actions validate their own inputs and permissions. Do not replace their
  // POST/Flight response with a page redirect; protected page requests still pass below.
  if (request.method === "POST" && request.headers.has("next-action")) {
    return NextResponse.next();
  }

  try {
    return await updateSupabaseSession(request);
  } catch {
    return NextResponse.redirect(new URL("/admin/login?error=auth_unavailable", request.url));
  }
}

export const config = {
  matcher: ["/admin/:path*"],
};
