"use client";

import { useActionState } from "react";
import Link from "next/link";
import { forgotAdminPasswordAction, type AuthActionState } from "@/app/admin/actions";
import { useAdminMessages } from "@/lib/admin-copy";
import { AdminAuthShell } from "@/components/admin/auth-shell";
import { FormNotice, SubmitButton, TextField } from "@/components/admin/form-controls";

export function AdminForgotPasswordForm() {
  const { copy } = useAdminMessages();
  const [actionState, formAction, pending] = useActionState<AuthActionState, FormData>(forgotAdminPasswordAction, { status: "idle" });
  const notice = actionState.status === "error" ? copy.recoveryError
    : actionState.status === "sent" ? copy.recoveryGeneric : "";

  return (
    <AdminAuthShell title={copy.forgotTitle} description={copy.forgotDescription} footer={<Link href="/admin/login" className="font-semibold text-[#315b49] hover:text-[#9c7b43]">{copy.backToLogin}</Link>}>
      <form action={formAction} className="space-y-5">
        {notice ? <FormNotice role={actionState.status === "error" ? "alert" : "status"}>{notice}</FormNotice> : null}
        <TextField id="email" label={copy.email} type="email" autoComplete="email" />
        <SubmitButton disabled={pending}>{pending ? copy.sending : copy.sendRecovery}</SubmitButton>
      </form>
    </AdminAuthShell>
  );
}
