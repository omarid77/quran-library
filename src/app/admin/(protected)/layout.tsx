import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAdminAccess } from "@/lib/supabase/admin-auth";

export default function ProtectedAdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f7f5ef]" aria-busy="true" />}>
      <RequireAdmin>{children}</RequireAdmin>
    </Suspense>
  );
}

async function RequireAdmin({ children }: { children: ReactNode }) {
  await connection();
  const { user, isAdmin } = await getAdminAccess();
  if (!user) redirect("/admin/login?error=session_required");
  if (!isAdmin) redirect("/api/admin/signout?reason=not_admin");
  return children;
}
