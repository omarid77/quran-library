import Link from "next/link";
import type { Language, SiteCopy } from "@/lib/site-data";
import { MarkIcon } from "@/components/icons";

type Props = { language: Language; t: SiteCopy };

export function Footer({ language, t }: Props) {
  return (
    <footer id="about" className="bg-[var(--forest-deep)] pb-28 pt-12 text-white">
      <div className="section-shell">
        <div className="flex flex-col justify-between gap-8 border-b border-white/10 pb-9 sm:flex-row sm:items-start">
          <div className="max-w-sm">
            <Link href="/#home" className="inline-flex items-center gap-3">
              <MarkIcon className="h-8 w-8 text-[#d7bd87]" />
              <span className="text-sm font-semibold tracking-[.12em]">QURAN <span className="text-[#d7bd87]">LIBRARY</span></span>
            </Link>
            <p className="mt-4 text-sm leading-7 text-white/55">{t.footerAbout}</p>
          </div>
          <nav aria-label={language === "ar" ? "روابط الموقع" : "Site links"} className="flex flex-wrap gap-x-7 gap-y-3 text-xs text-white/65">
            <Link className="transition hover:text-[#e1c98f]" href="/#home">{t.nav.home}</Link>
            <Link className="transition hover:text-[#e1c98f]" href="/#reciters">{t.nav.reciters}</Link>
            <Link className="transition hover:text-[#e1c98f]" href="/#surahs">{t.nav.surahs}</Link>
            <Link className="transition hover:text-[#e1c98f]" href="/#about">{t.nav.about}</Link>
          </nav>
        </div>
        <div className="flex flex-col gap-2 pt-5 text-[10px] text-white/40 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Quran Library. {t.footerCopyright}.</p>
          <p>{language === "ar" ? "صُنعت لتكون لحظتك أكثر سكينة." : "Made for a quieter moment."}</p>
        </div>
      </div>
    </footer>
  );
}
