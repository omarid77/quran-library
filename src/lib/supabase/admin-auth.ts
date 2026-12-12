import "server-only";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getAdminAccess() {
  const supabase = await createSupabaseServerClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();

  if (!user || userError) return { user: null, isAdmin: false };

  const { data: adminRecord, error: adminError } = await supabase
    .from("admin_users")
    .select("user_id, role")
    .eq("user_id", user.id)
    .maybeSingle();

  const { data: isAdminResult, error: isAdminError } = await supabase.rpc("is_admin");

  const adminRecordConfirmsAccess =
    !adminError && adminRecord?.role === "admin" && adminRecord.user_id === user.id;
  return {
    user,
    isAdmin: adminRecordConfirmsAccess || (!isAdminError && isAdminResult === true),
  };
}
