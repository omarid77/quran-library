"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type AuthActionState = {
  status: "idle" | "error" | "sent" | "password_mismatch" | "password_too_short" | "reset_error";
};

export async function signInAdminAction(_previousState: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const email = formData.get("email");
  const password = formData.get("password");
  if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
    return { status: "error" };
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) return { status: "error" };
  } catch {
    return { status: "error" };
  }

  redirect("/admin");
}

export async function forgotAdminPasswordAction(_previousState: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const email = formData.get("email");
  if (typeof email !== "string" || !email.trim()) return { status: "error" };

  try {
    const requestHeaders = await headers();
    const originHeader = requestHeaders.get("origin");
    const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
    if (!originHeader || !host || new URL(originHeader).host !== host) return { status: "error" };

    const callback = new URL("/auth/callback", originHeader);
    callback.searchParams.set("next", "/admin/reset-password");
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: callback.toString() });
    return { status: error ? "error" : "sent" };
  } catch {
    return { status: "error" };
  }
}

export async function resetAdminPasswordAction(_previousState: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const password = formData.get("new-password");
  const confirmation = formData.get("confirm-password");
  if (typeof password !== "string" || typeof confirmation !== "string") {
    return { status: "error" };
  }
  if (password.length < 8) return { status: "password_too_short" };
  if (password !== confirmation) return { status: "password_mismatch" };

  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (!user || userError) return { status: "reset_error" };

    const { error } = await supabase.auth.updateUser({ password });
    if (error) return { status: "reset_error" };
  } catch {
    return { status: "reset_error" };
  }

  redirect("/admin");
}

export async function logoutAdminAction(): Promise<never> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
