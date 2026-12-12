"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { signInAdminAction, type AuthActionState } from "@/app/admin/actions";
import { useAdminErrorCode, useAdminMessages } from "@/lib/admin-copy";
import { AdminAuthShell } from "@/components/admin/auth-shell";
import { FormNotice, PasswordField, SubmitButton, TextField } from "@/components/admin/form-controls";

export function AdminLoginForm() {
  const { copy } = useAdminMessages();
  const errorCode = useAdminErrorCode();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [actionState, formAction, pending] = useActionState<AuthActionState, FormData>(signInAdminAction, { status: "idle" });
  const queryNotice = errorCode === "not_admin" ? copy.notAdmin
    : errorCode === "auth_unavailable" ? copy.authUnavailable
      : errorCode === "signed_out" ? copy.signedOut
        : errorCode === "reset_link_invalid" ? copy.invalidReset
          : errorCode ? copy.sessionRequired : "";
  const notice = actionState.status === "error" ? copy.loginError : queryNotice;

  return (
    <AdminAuthShell title={copy.signInTitle} description={copy.signInDescription} footer={<Link href="/" className="font-semibold text-[#315b49] hover:text-[#9c7b43]">{copy.returnSite}</Link>}>
      <form action={formAction} className="space-y-5">
        {notice ? <FormNotice>{notice}</FormNotice> : null}
        <TextField id="email" label={copy.email} type="email" autoComplete="username" />
        <PasswordField
          id="password"
          label={copy.password}
          autoComplete="current-password"
          visible={passwordVisible}
          onToggleVisibility={() => setPasswordVisible((visible) => !visible)}
          showLabel={copy.showPassword}
          hideLabel={copy.hidePassword}
        />
        <div className="flex justify-end">
          <Link href="/admin/forgot-password" className="rounded text-sm font-semibold text-[#846b3e] underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#b08e52]">{copy.forgotPassword}</Link>
        </div>
        <SubmitButton disabled={pending}>{pending ? copy.signingIn : copy.signIn}</SubmitButton>
      </form>
    </AdminAuthShell>
  );
}
