"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useAudioPlayer } from "@/components/audio-player";
import { FeaturedReciters } from "@/components/featured-reciters";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Hero } from "@/components/hero";
import { PopularSurahs } from "@/components/popular-surahs";
import { SearchSection } from "@/components/search-section";
import { copy, type Language } from "@/lib/site-data";
import type { Reciter, Surah } from "@/lib/mp3quran";
import { getLanguageSnapshot, getServerLanguageSnapshot, setStoredLanguage, subscribeToLanguage } from "@/lib/language-store";
import { AdSlot } from "@/components/ad-slot";

const EMPTY_RECITERS: Reciter[] = [];
const EMPTY_SURAHS: Surah[] = [];

type QueryState<T> =
  | { key: string; status: "loading" }
  | { key: string; status: "error" }
  | { key: string; status: "success"; data: T };

async function requestJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`Request failed: ${response.status}`);
  return (await response.json()) as T;
}

export default function Home() {
  const language = useSyncExternalStore(subscribeToLanguage, getLanguageSnapshot, getServerLanguageSnapshot) as Language;
  const [query, setQuery] = useState("");
  const [retryVersion, setRetryVersion] = useState(0);
  const [showAllReciters, setShowAllReciters] = useState(false);
  const [reciterState, setReciterState] = useState<QueryState<Reciter[]>>({ key: "ar:0", status: "loading" });
  const [surahState, setSurahState] = useState<QueryState<Surah[]>>({ key: "ar:0", status: "loading" });
  const { playQueue } = useAudioPlayer();
  const requestKey = `${language}:${retryVersion}`;

  useEffect(() => {
    const controller = new AbortController();

    void requestJson<{ reciters: Reciter[] }>(`/api/reciters?language=${language}`, controller.signal)
      .then(({ reciters }) => setReciterState({ key: requestKey, status: "success", data: reciters }))
      .catch(() => {
        if (!controller.signal.aborted) setReciterState({ key: requestKey, status: "error" });
      });

    void requestJson<{ surahs: Surah[] }>(`/api/surahs?language=${language}`, controller.signal)
      .then(({ surahs }) => setSurahState({ key: requestKey, status: "success", data: surahs }))
      .catch(() => {
        if (!controller.signal.aborted) setSurahState({ key: requestKey, status: "error" });
      });

    return () => controller.abort();
  }, [language, requestKey]);

  const reciterStatus = reciterState.key === requestKey ? reciterState.status : "loading";
  const surahStatus = surahState.key === requestKey ? surahState.status : "loading";
  const allReciters = reciterStatus === "success" && reciterState.status === "success" ? reciterState.data : EMPTY_RECITERS;
  const filteredReciters = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase(language);
    if (!normalized) return allReciters;
    return allReciters.filter((reciter) =>
      `${reciter.name.ar} ${reciter.name.en}`.toLocaleLowerCase(language).includes(normalized),
    );
  }, [allReciters, language, query]);
  const hasQuery = query.trim().length > 0;
  const featuredReciters = hasQuery || showAllReciters ? filteredReciters : filteredReciters.slice(0, 8);
  const allSurahs = surahStatus === "success" && surahState.status === "success" ? surahState.data : EMPTY_SURAHS;
  const surahs = useMemo(() => allSurahs.filter((surah) => copy[language].featuredSurahIds.includes(surah.id)), [allSurahs, language]);
  const t = copy[language];

  const playReciter = (reciter: Reciter) => {
    const moshaf = reciter.moshaf.find((candidate) => candidate.tracks.length > 0);
    if (!moshaf) return;
    const surahsById = new Map(allSurahs.map((surah) => [surah.id, surah]));
    const tracks = moshaf.tracks.map((track) => {
      const surah = surahsById.get(track.surahId);
      return {
        reciterId: reciter.id,
        moshafId: moshaf.id,
        surahId: track.surahId,
        reciterName: reciter.name,
        surahName: surah?.name ?? { ar: `سورة ${track.surahId}`, en: `Surah ${track.surahId}` },
        audioUrl: track.url,
      };
    });
    playQueue(tracks);
  };

  return (
    <div className="min-h-screen bg-[var(--paper)] pb-28 text-[var(--ink)]">
      <Header language={language} onLanguageChange={setStoredLanguage} t={t} />
      <main>
        <Hero language={language} t={t} onPlay={() => { if (allReciters[0]) playReciter(allReciters[0]); }} />
        <AdSlot placement="home_hero" language={language} className="-mt-6 mb-6 relative z-10" />
        <SearchSection language={language} query={query} onQueryChange={setQuery} t={t} />
        <AdSlot placement="home_featured" language={language} className="pt-10" />
        <FeaturedReciters
          language={language}
          reciters={featuredReciters}
          totalCount={filteredReciters.length}
          status={reciterStatus}
          hasQuery={hasQuery}
          expanded={showAllReciters}
          onRetry={() => setRetryVersion((value) => value + 1)}
          onToggleExpanded={() => setShowAllReciters((expanded) => !expanded)}
          onPlay={playReciter}
          t={t}
        />

        <PopularSurahs
          language={language}
          surahs={surahs}
          status={surahStatus}
          onRetry={() => setRetryVersion((value) => value + 1)}
          t={t}
        />
      </main>
      <AdSlot placement="footer" language={language} className="pb-10" />
      <Footer language={language} t={t} />
    </div>
  );
}
