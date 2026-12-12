import { redirect } from "next/navigation";
import { connection } from "next/server";
import { AdminHome } from "@/components/admin/admin-home";
import { getAdminAccess } from "@/lib/supabase/admin-auth";

export default async function AdminDashboardPage() {
  await connection();
  const { user, isAdmin } = await getAdminAccess();
  if (!user) redirect("/admin/login?error=session_required");
  if (!isAdmin) redirect("/api/admin/signout?reason=not_admin");
  return <AdminHome email={user.email ?? ""} />;
}
