import type { Language, SiteCopy } from "@/lib/site-data";
import type { Surah } from "@/lib/mp3quran";
import { formatNumber } from "@/lib/format";

type Props = { language: Language; surahs: Surah[]; status: "loading" | "error" | "success"; onRetry: () => void; t: SiteCopy };

export function PopularSurahs({ language, surahs, status, onRetry, t }: Props) {
  return (
    <section id="surahs" aria-labelledby="surahs-title" className="bg-[var(--paper-deep)] py-20 sm:py-24">
      <div className="section-shell">
        <div className="mb-9">
          <p className="mb-3 text-xs font-semibold tracking-[.12em] text-[#a8864e]">{t.surahsEyebrow}</p>
          <h2 id="surahs-title" className="text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">{t.surahsTitle}</h2>
          <p className="mt-3 text-sm text-[var(--muted)]">{t.surahsDescription}</p>
        </div>
        {status === "loading" ? (
          <div aria-label={t.loadingDetail} aria-busy="true" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => <div key={index} className="h-[76px] animate-pulse rounded-xl border border-[#e3dfd3] bg-white/70" />)}
          </div>
        ) : status === "error" ? (
          <div role="alert" className="rounded-xl border border-[#e3dfd3] bg-white/70 px-5 py-8 text-center">
            <p className="text-sm text-[var(--muted)]">{t.surahDataError}</p>
            <button type="button" onClick={onRetry} className="mt-4 rounded-full border border-[#d8cbb6] px-4 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-white">{t.retry}</button>
          </div>
        ) : surahs.length === 0 ? (
          <p role="status" className="rounded-xl border border-dashed border-[#d8d3c5] bg-white/50 px-5 py-10 text-center text-sm text-[var(--muted)]">{t.noSurahs}</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {surahs.map((surah) => (
              <article key={surah.id} className="group flex items-center gap-4 rounded-xl border border-[#e3dfd3] bg-white/70 p-4 transition hover:border-[#cbbb92] hover:bg-white">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--forest)] text-xs font-medium text-[#e5d4a7]">{formatNumber(surah.id, language, language === "en" ? 2 : 1)}</span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-semibold text-[var(--ink)]">{surah.name[language]}</h3>
                  <p lang={language === "ar" ? "en" : "ar"} className="mt-1 text-xs text-[var(--muted)]">{surah.name[language === "ar" ? "en" : "ar"]}</p>
                </div>
                <div className="text-end">
                  <span className="block text-sm text-[#5f6f62]">{formatNumber(surah.ayahCount, language)}</span>
                  <span className="text-[10px] text-[#92978e]">{t.verses}</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
