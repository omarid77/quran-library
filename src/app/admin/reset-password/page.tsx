import { Suspense } from "react";
import { connection } from "next/server";
import { AdminResetPasswordForm } from "@/components/admin/reset-password-form";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default function AdminResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#092c24]" aria-busy="true" />}>
      <ResetPasswordPageContent />
    </Suspense>
  );
}

async function ResetPasswordPageContent() {
  await connection();
  const supabase = await createSupabaseServerClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  return <AdminResetPasswordForm hasValidSession={!error && Boolean(user)} />;
}
