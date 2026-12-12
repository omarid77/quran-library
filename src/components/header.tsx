import Link from "next/link";
import type { Language, SiteCopy } from "@/lib/site-data";
import { MarkIcon } from "@/components/icons";

type Props = { language: Language; onLanguageChange: (language: Language) => void; t: SiteCopy };

export function Header({ language, onLanguageChange, t }: Props) {
  return (
    <header className="absolute inset-x-0 top-0 z-20 text-white">
      <div className="section-shell flex h-[82px] items-center justify-between border-b border-white/10">
        <Link href="/#home" className="flex items-center gap-3" aria-label="Quran Library home">
          <MarkIcon className="h-9 w-9 text-[#d7bd87]" />
          <span className="text-sm font-semibold tracking-[.12em] sm:text-base">QURAN <span className="text-[#d7bd87]">LIBRARY</span></span>
        </Link>
        <nav aria-label={language === "ar" ? "التنقل الرئيسي" : "Main navigation"} className="hidden items-center gap-8 text-sm text-white/75 lg:flex">
          <Link className="transition-colors hover:text-[#e1c98f]" href="/#home">{t.nav.home}</Link>
          <Link className="transition-colors hover:text-[#e1c98f]" href="/#reciters">{t.nav.reciters}</Link>
          <Link className="transition-colors hover:text-[#e1c98f]" href="/#surahs">{t.nav.surahs}</Link>
          <Link className="transition-colors hover:text-[#e1c98f]" href="/#about">{t.nav.about}</Link>
        </nav>
        <button
          type="button"
          onClick={() => onLanguageChange(language === "ar" ? "en" : "ar")}
          className="rounded-full border border-white/20 px-4 py-2 text-xs font-medium text-white transition-colors hover:border-[#d7bd87]/70 hover:text-[#e8d8b1] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e4cf9e]"
          aria-label={language === "ar" ? "Switch language to English" : "تغيير اللغة إلى العربية"}
        >
          {t.languageLabel}
        </button>
      </div>
    </header>
  );
}
