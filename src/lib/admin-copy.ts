"use client";

import { useSyncExternalStore } from "react";
import { getLanguageSnapshot, getServerLanguageSnapshot, setStoredLanguage, subscribeToLanguage } from "@/lib/language-store";

const adminMessages = {
  ar: {
    language: "English",
    signInTitle: "دخول المدير",
    signInDescription: "سجّل الدخول للوصول إلى مساحة الإدارة الآمنة.",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    showPassword: "إظهار كلمة المرور",
    hidePassword: "إخفاء كلمة المرور",
    forgotPassword: "نسيت كلمة المرور؟",
    signIn: "تسجيل الدخول",
    signingIn: "جارٍ تسجيل الدخول...",
    loginError: "تعذر تسجيل الدخول. تحقق من البيانات وحاول مرة أخرى.",
    sessionRequired: "انتهت الجلسة أو يلزم تسجيل الدخول للمتابعة.",
    authUnavailable: "تعذر التحقق من الجلسة الآن. حاول تسجيل الدخول مجدداً.",
    notAdmin: "هذا الحساب غير مخوّل لدخول لوحة الإدارة.",
    signedOut: "تم تسجيل الخروج.",
    forgotTitle: "استعادة كلمة المرور",
    forgotDescription: "أدخل بريد حسابك. إذا كان مرتبطاً بحساب، سنرسل إليه رابط الاستعادة.",
    sendRecovery: "إرسال رابط الاستعادة",
    sending: "جارٍ الإرسال...",
    recoveryGeneric: "إذا كان البريد مرتبطاً بحساب، وكان الإرسال متاحاً، فسيصلك رابط الاستعادة.",
    recoveryError: "تعذر إرسال الطلب الآن. حاول مجدداً لاحقاً.",
    backToLogin: "العودة إلى تسجيل الدخول",
    resetTitle: "تعيين كلمة مرور جديدة",
    resetDescription: "اكتب كلمة المرور الجديدة لتحديث حسابك.",
    newPassword: "كلمة المرور الجديدة",
    confirmPassword: "تأكيد كلمة المرور",
    savePassword: "حفظ كلمة المرور",
    savingPassword: "جارٍ حفظ كلمة المرور...",
    passwordMismatch: "كلمتا المرور غير متطابقتين.",
    passwordTooShort: "استخدم 8 أحرف على الأقل.",
    resetSuccess: "تم تحديث كلمة المرور. جارٍ فتح لوحة الإدارة.",
    resetError: "تعذر تحديث كلمة المرور. اطلب رابط استعادة جديداً.",
    invalidReset: "رابط الاستعادة غير صالح أو منتهي الصلاحية.",
    checkingLink: "جارٍ التحقق من رابط الاستعادة...",
    dashboardGreeting: "مرحباً بك في لوحة الإدارة",
    dashboardDescription: "تم التحقق من جلسة المدير وصلاحيته بنجاح.",
    adminEmail: "البريد المسجّل",
    logout: "تسجيل الخروج",
    loggingOut: "جارٍ تسجيل الخروج...",
    returnSite: "العودة إلى الموقع",
    brandCaption: "مساحة آمنة لإدارة Quran Library",
  },
  en: {
    language: "العربية",
    signInTitle: "Administrator sign in",
    signInDescription: "Sign in to access the secure administration area.",
    email: "Email address",
    password: "Password",
    showPassword: "Show password",
    hidePassword: "Hide password",
    forgotPassword: "Forgot password?",
    signIn: "Sign in",
    signingIn: "Signing in...",
    loginError: "Unable to sign in. Check your details and try again.",
    sessionRequired: "Your session has expired or you need to sign in to continue.",
    authUnavailable: "We could not verify your session. Please sign in again.",
    notAdmin: "This account is not authorized to access the admin area.",
    signedOut: "You have been signed out.",
    forgotTitle: "Reset your password",
    forgotDescription: "Enter your account email. If it is registered, we will send a recovery link.",
    sendRecovery: "Send recovery link",
    sending: "Sending...",
    recoveryGeneric: "If this email belongs to an account and delivery is available, a recovery link will arrive.",
    recoveryError: "We could not send the request right now. Please try again later.",
    backToLogin: "Back to sign in",
    resetTitle: "Set a new password",
    resetDescription: "Enter a new password to update your account.",
    newPassword: "New password",
    confirmPassword: "Confirm password",
    savePassword: "Save password",
    savingPassword: "Saving password...",
    passwordMismatch: "The passwords do not match.",
    passwordTooShort: "Use at least 8 characters.",
    resetSuccess: "Your password has been updated. Opening the admin area...",
    resetError: "We could not update your password. Request a new recovery link.",
    invalidReset: "This recovery link is invalid or has expired.",
    checkingLink: "Checking recovery link...",
    dashboardGreeting: "Welcome to the admin area",
    dashboardDescription: "Your administrator session and permission have been verified.",
    adminEmail: "Signed-in email",
    logout: "Sign out",
    loggingOut: "Signing out...",
    returnSite: "Return to the site",
    brandCaption: "A secure space for Quran Library administration",
  },
} as const;

export function useAdminMessages() {
  const language = useSyncExternalStore(subscribeToLanguage, getLanguageSnapshot, getServerLanguageSnapshot);
  return {
    language,
    direction: language === "ar" ? "rtl" : "ltr",
    copy: adminMessages[language],
    toggleLanguage: () => setStoredLanguage(language === "ar" ? "en" : "ar"),
  };
}

function subscribeToQueryChanges(callback: () => void) {
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
}

function getErrorCodeSnapshot() {
  return new URLSearchParams(window.location.search).get("error") ?? "";
}

export function useAdminErrorCode() {
  return useSyncExternalStore(subscribeToQueryChanges, getErrorCodeSnapshot, () => "");
}
