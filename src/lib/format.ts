import type { Language } from "@/lib/site-data";

export function formatNumber(value: number, language: Language, minDigits = 1) {
  return new Intl.NumberFormat(language === "ar" ? "ar-EG" : "en-US", {
    minimumIntegerDigits: minDigits,
  }).format(value);
}