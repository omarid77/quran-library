import type { Language, SiteCopy } from "@/lib/site-data";
import { SearchIcon } from "@/components/icons";

type Props = { language: Language; query: string; onQueryChange: (value: string) => void; t: SiteCopy };

export function SearchSection({ language, query, onQueryChange, t }: Props) {
  return (
    <section aria-labelledby="search-title" className="relative z-10 -mt-8">
      <div className="section-shell">
        <div className="mx-auto flex max-w-[800px] flex-col gap-5 rounded-2xl border border-[#eae6da] bg-white p-5 shadow-[0_18px_50px_rgba(29,50,39,.08)] sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-6">
          <div className="shrink-0">
            <h2 id="search-title" className="text-lg font-semibold text-[var(--ink)]">{t.searchTitle}</h2>
            <p className="mt-1 text-xs text-[var(--muted)]">{t.searchDescription}</p>
          </div>
          <label className="relative block w-full sm:max-w-[340px]">
            <span className="sr-only">{t.searchPlaceholder}</span>
            <SearchIcon className="pointer-events-none absolute start-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#859087]" />
            <input
              type="search"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder={t.searchPlaceholder}
              className="h-12 w-full rounded-xl border border-[#e8e7df] bg-[#fbfaf7] pe-4 ps-12 text-sm text-[var(--ink)] outline-none transition placeholder:text-[#a1a69e] focus:border-[#a9b8a7] focus:ring-4 focus:ring-[#69836c]/10"
              dir={language === "ar" ? "rtl" : "ltr"}
            />
          </label>
        </div>
      </div>
    </section>
  );
}
