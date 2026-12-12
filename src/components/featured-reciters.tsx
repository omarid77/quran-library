import Link from "next/link";
import type { Language, SiteCopy } from "@/lib/site-data";
import type { Reciter } from "@/lib/mp3quran";
import { PlayIcon } from "@/components/icons";
import { formatNumber } from "@/lib/format";

type Status = "loading" | "error" | "success";
type Props = {
  language: Language;
  reciters: Reciter[];
  totalCount: number;
  status: Status;
  hasQuery: boolean;
  expanded: boolean;
  onRetry: () => void;
  onToggleExpanded: () => void;
  onPlay: (reciter: Reciter) => void;
  t: SiteCopy;
};

export function FeaturedReciters({ language, reciters, totalCount, status, hasQuery, expanded, onRetry, onToggleExpanded, onPlay, t }: Props) {
  return (
    <section id="reciters" aria-labelledby="reciters-title" className="section-shell scroll-mt-20 py-20 sm:py-24">
      <div className="mb-9 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-3 text-xs font-semibold tracking-[.12em] text-[#a8864e]">{t.featuredEyebrow}</p>
          <h2 id="reciters-title" className="text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">{t.featuredTitle}</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--muted)]">{t.featuredDescription}</p>
        </div>
        <span className="w-fit rounded-full border border-[#e4dfd1] px-3 py-1.5 text-[11px] text-[#7d837b]">{t.sourceLabel}</span>
      </div>

      {status === "loading" ? (
        <div aria-label={t.loadingReciters} aria-busy="true" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => <div key={index} className="h-[270px] animate-pulse rounded-2xl border border-[#ebe7dc] bg-white" />)}
        </div>
      ) : status === "error" ? (
        <div role="alert" className="rounded-xl border border-[#ead8d2] bg-white px-5 py-8 text-center">
          <p className="text-sm text-[#875c50]">{t.reciterError}</p>
          <button type="button" onClick={onRetry} className="mt-4 rounded-full border border-[#d8cbb6] px-4 py-2 text-xs font-semibold text-[var(--ink)] transition hover:bg-[var(--paper)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--forest)]">{t.retry}</button>
        </div>
      ) : reciters.length === 0 ? (
        <p role="status" className="rounded-xl border border-dashed border-[#d8d3c5] px-5 py-10 text-center text-sm text-[var(--muted)]">{hasQuery ? t.noResults : t.noReciters}</p>
      ) : (
        <>
          <p className="mb-4 text-xs text-[var(--muted)]" aria-live="polite">{formatNumber(totalCount, language)} {t.resultCount}</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {reciters.map((reciter) => (
              <article key={reciter.id} className="group overflow-hidden rounded-2xl border border-[#ebe7dc] bg-white transition duration-300 hover:-translate-y-1 hover:border-[#d5c79f] hover:shadow-[0_16px_40px_rgba(30,54,40,.08)]">
                <div className="flex items-center justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <Link href={`/reciters/${reciter.id}`} className="block truncate text-sm font-semibold text-[var(--ink)] hover:text-[#68816d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--forest)]">{reciter.name[language]}</Link>
                    <p className="mt-1 text-[11px] text-[var(--muted)]">{formatNumber(reciter.moshaf.length, language)} {t.moshaf}</p>
                  </div>
                  <button type="button" onClick={() => onPlay(reciter)} disabled={!reciter.moshaf.some((moshaf) => moshaf.tracks.length > 0)} aria-label={`${t.listen}: ${reciter.name[language]}`} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--forest)] text-white transition hover:bg-[#1b5443] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--forest)] disabled:cursor-not-allowed disabled:opacity-40">
                    <PlayIcon className="h-4 w-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>
          {!hasQuery && totalCount > 8 && (
            <div className="mt-7 text-center">
              <button type="button" onClick={onToggleExpanded} aria-expanded={expanded} className="rounded-full border border-[#d8cbb6] px-5 py-2.5 text-xs font-semibold text-[var(--ink)] transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--forest)]">
                {expanded ? t.showLess : t.viewAll}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
