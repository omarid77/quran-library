"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { resetAdminPasswordAction, type AuthActionState } from "@/app/admin/actions";
import { useAdminMessages } from "@/lib/admin-copy";
import { AdminAuthShell } from "@/components/admin/auth-shell";
import { FormNotice, PasswordField, SubmitButton } from "@/components/admin/form-controls";

export function AdminResetPasswordForm({ hasValidSession }: { hasValidSession: boolean }) {
  const { copy } = useAdminMessages();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [actionState, formAction, pending] = useActionState<AuthActionState, FormData>(resetAdminPasswordAction, { status: "idle" });
  const notice = actionState.status === "password_mismatch" ? copy.passwordMismatch
    : actionState.status === "password_too_short" ? copy.passwordTooShort
      : actionState.status === "reset_error" || actionState.status === "error" ? copy.resetError
        : "";

  return (
    <AdminAuthShell title={copy.resetTitle} description={copy.resetDescription} footer={<Link href="/admin/login" className="font-semibold text-[#315b49] hover:text-[#9c7b43]">{copy.backToLogin}</Link>}>
      {!hasValidSession ? <FormNotice>{copy.invalidReset}</FormNotice> : null}
      {hasValidSession ? (
        <form action={formAction} className="space-y-5">
          {notice ? <FormNotice>{notice}</FormNotice> : null}
          <PasswordField
            id="new-password"
            label={copy.newPassword}
            autoComplete="new-password"
            visible={passwordVisible}
            onToggleVisibility={() => setPasswordVisible((visible) => !visible)}
            showLabel={copy.showPassword}
            hideLabel={copy.hidePassword}
          />
          <PasswordField
            id="confirm-password"
            label={copy.confirmPassword}
            autoComplete="new-password"
            visible={passwordVisible}
            onToggleVisibility={() => setPasswordVisible((visible) => !visible)}
            showLabel={copy.showPassword}
            hideLabel={copy.hidePassword}
          />
          <SubmitButton disabled={pending}>{pending ? copy.savingPassword : copy.savePassword}</SubmitButton>
        </form>
      ) : null}
    </AdminAuthShell>
  );
}
