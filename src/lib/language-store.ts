import type { Language } from "@/lib/site-data";

const LANGUAGE_KEY = "quran-library-language";
const CHANGE_EVENT = "quran-library-language-change";

export function getLanguageSnapshot(): Language {
  try {
    const saved = window.localStorage.getItem(LANGUAGE_KEY);
    return saved === "en" ? "en" : "ar";
  } catch {
    return "ar";
  }
}

export function getServerLanguageSnapshot(): Language {
  return "ar";
}

export function setStoredLanguage(language: Language) {
  try {
    window.localStorage.setItem(LANGUAGE_KEY, language);
  } catch {
    // The selected language still updates for this session when storage is unavailable.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function subscribeToLanguage(callback: () => void) {
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}
