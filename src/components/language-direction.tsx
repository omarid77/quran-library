"use client";

import { useEffect, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { getLanguageSnapshot, getServerLanguageSnapshot, subscribeToLanguage } from "@/lib/language-store";

export function LanguageDirection({ children }: { children: ReactNode }) {
  const language = useSyncExternalStore(subscribeToLanguage, getLanguageSnapshot, getServerLanguageSnapshot);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  }, [language]);

  return children;
}
