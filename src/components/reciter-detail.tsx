"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import type { Language, SiteCopy } from "@/lib/site-data";
import type { Reciter, Surah } from "@/lib/mp3quran";
import { copy } from "@/lib/site-data";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { PlayIcon } from "@/components/icons";
import { ReciterPortrait } from "@/components/reciter-portrait";
import { useAudioPlayer } from "@/components/audio-player";
import { getLanguageSnapshot, getServerLanguageSnapshot, setStoredLanguage, subscribeToLanguage } from "@/lib/language-store";
import { formatNumber } from "@/lib/format";

type Details = { reciter: Reciter; surahs: Surah[] };
type DetailState =
  | { key: string; status: "loading" }
  | { key: string; status: "error" }
  | { key: string; status: "not-found" }
  | { key: string; status: "success"; data: Details };

async function jsonOrThrow<T>(response: Response): Promise<T> {
  if (!response.ok) throw new Error(`Request failed: ${response.status}`);
  return (await response.json()) as T;
}

function LoadingState({ t }: { t: SiteCopy }) {
  return <div aria-label={t.loadingDetail} aria-busy="true" className="section-shell py-14"><div className="h-16 w-2/3 animate-pulse rounded-xl bg-[#e8e5dc]" /><div className="mt-8 grid gap-3 sm:grid-cols-2">{Array.from({ length: 8 }, (_, index) => <div key={index} className="h-[76px] animate-pulse rounded-xl bg-[#e8e5dc]" />)}</div></div>;
}

export function ReciterDetail({ id }: { id: string }) {
  const language = useSyncExternalStore(subscribeToLanguage, getLanguageSnapshot, getServerLanguageSnapshot) as Language;
  const player = useAudioPlayer();
  const t = copy[language];
  const [retryVersion, setRetryVersion] = useState(0);
  const [state, setState] = useState<DetailState>({ key: "", status: "loading" });
  const [selectedMoshafId, setSelectedMoshafId] = useState<number | null>(null);
  const requestKey = `${id}:${language}:${retryVersion}`;

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      try {
        const [reciterResponse, surahResponse] = await Promise.all([
          fetch(`/api/reciters/${encodeURIComponent(id)}`, { signal: controller.signal }),
          fetch(`/api/surahs?language=${language}`, { signal: controller.signal }),
        ]);
        if (reciterResponse.status === 404) {
          setState({ key: requestKey, status: "not-found" });
          return;
        }
        const [{ reciter }, { surahs }] = await Promise.all([
          jsonOrThrow<{ reciter: Reciter }>(reciterResponse),
          jsonOrThrow<{ surahs: Surah[] }>(surahResponse),
        ]);
        setState({ key: requestKey, status: "success", data: { reciter, surahs } });
      } catch {
        if (!controller.signal.aborted) setState({ key: requestKey, status: "error" });
      }
    };
    void load();
    return () => controller.abort();
  }, [id, language, requestKey]);

  const status = state.key === requestKey ? state.status : "loading";
  const data = state.key === requestKey && state.status === "success" ? state.data : null;
  const reciter = data?.reciter;
  const selectedMoshaf = reciter?.moshaf.find((moshaf) => moshaf.id === selectedMoshafId)
    ?? reciter?.moshaf.find((moshaf) => moshaf.tracks.length > 0)
    ?? reciter?.moshaf[0]
    ?? null;
  const available = useMemo(() => {
    if (!data || !selectedMoshaf) return [];
    const surahsById = new Map(data.surahs.map((surah) => [surah.id, surah]));
    const tracksById = new Map(selectedMoshaf.tracks.map((track) => [track.surahId, track]));
    return selectedMoshaf.surahIds.flatMap((surahId) => {
      const surah = surahsById.get(surahId);
      const track = tracksById.get(surahId);
      return surah && track ? [{ surah, track }] : [];
    });
  }, [data, selectedMoshaf]);
  const playerTracks = useMemo(() => available.map(({ surah, track }) => ({
    reciterId: reciter?.id ?? 0,
    moshafId: selectedMoshaf?.id ?? 0,
    surahId: surah.id,
    reciterName: reciter?.name ?? { ar: "", en: "" },
    surahName: surah.name,
    audioUrl: track.url,
  })), [available, reciter, selectedMoshaf]);

  const retry = useCallback(() => setRetryVersion((value) => value + 1), []);
  const playTrack = (index: number) => {
    const track = playerTracks[index];
    if (!track) return;
    const current = player.currentTrack;
    if (current?.reciterId === track.reciterId && current.moshafId === track.moshafId && current.surahId === track.surahId) {
      player.togglePlayback();
    } else {
      player.playQueue(playerTracks, index);
    }
  };

  let content;
  if (status === "loading") {
    content = <LoadingState t={t} />;
  } else if (status === "error") {
    content = null;
  } else if (status === "not-found") {
    content = null;
  } else if (!reciter || !selectedMoshaf) {
    content = <p role="status" className="section-shell py-16 text-center text-sm text-[var(--muted)]">{t.emptyMoshaf}</p>;
  } else {
    content = (
        <section className="section-shell py-14" aria-labelledby="available-surahs-title">
          <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-2 text-xs font-semibold tracking-[.12em] text-[#a8864e]">{t.availableSurahs}</p>
              <h2 id="available-surahs-title" className="text-2xl font-semibold text-[var(--ink)]">{t.moshaf}: {selectedMoshaf.name[language]}</h2>
              <p className="mt-2 text-xs text-[var(--muted)]">{formatNumber(available.length, language)} {t.availableSurahs}</p>
            </div>
            <div className="flex flex-col gap-3 sm:min-w-[320px]">
              <label className="flex flex-col gap-2 text-xs text-[var(--muted)]">
                <span>{t.selectMoshaf}</span>
                <select value={selectedMoshaf.id} onChange={(event) => setSelectedMoshafId(Number(event.target.value))} className="h-11 rounded-xl border border-[#e3dfd3] bg-white px-3 text-sm text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#527b65]">
                  {reciter.moshaf.map((moshaf) => <option key={moshaf.id} value={moshaf.id}>{moshaf.name[language]} · {formatNumber(moshaf.tracks.length, language)} {t.availableSurahs}</option>)}
                </select>
              </label>
              <button type="button" onClick={() => player.playQueue(playerTracks)} disabled={playerTracks.length === 0} className="h-10 rounded-full bg-[var(--forest)] px-5 text-xs font-semibold text-white transition hover:bg-[#1b5443] disabled:cursor-not-allowed disabled:opacity-40">{t.playAll}</button>
            </div>
          </div>
          {available.length > 0 ? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {available.map(({ surah, track }, index) => {
              const isCurrent = player.currentTrack?.reciterId === reciter.id && player.currentTrack.moshafId === selectedMoshaf.id && player.currentTrack.surahId === surah.id;
              return <article key={surah.id} className={`flex items-center gap-3 rounded-xl border bg-white/80 p-4 transition hover:border-[#cbbb92] ${isCurrent ? "border-[#b49963] ring-1 ring-[#b49963]/30" : "border-[#e3dfd3]"}`}>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--forest)] text-xs text-[#e5d4a7]">{formatNumber(surah.id, language, language === "en" ? 2 : 1)}</span>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-semibold text-[var(--ink)]">{surah.name[language]}</h3>
                  <p className="mt-1 text-[11px] text-[var(--muted)]">{formatNumber(surah.ayahCount, language)} {t.verses}{isCurrent ? ` · ${player.isPlaying ? t.playerPlaying : t.playerPaused}` : ""}</p>
                </div>
                <button type="button" onClick={() => playTrack(index)} aria-label={`${isCurrent && player.isPlaying ? (language === "ar" ? "إيقاف مؤقت" : "Pause") : t.playSurah}: ${surah.name[language]}`} aria-pressed={isCurrent && player.isPlaying} className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--forest)] text-white hover:bg-[#1b5443]"><PlayIcon playing={isCurrent && player.isPlaying} className="h-4 w-4" /></button>
                <a href={`/api/audio-download?url=${encodeURIComponent(track.url)}`} download={`${String(surah.id).padStart(3, "0")}.mp3`} aria-label={`${t.downloadMp3}: ${surah.name[language]}`} className="rounded-full border border-[#dcd6c8] px-3 py-2 text-[10px] font-semibold text-[var(--ink)] hover:bg-[var(--paper)]">MP3</a>
              </article>;
            })}
          </div> : <p role="status" className="rounded-xl border border-dashed border-[#d8d3c5] px-5 py-10 text-center text-sm text-[var(--muted)]">{t.emptyMoshaf}</p>}
        </section>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--paper)] pb-8 text-[var(--ink)]">
      <Header language={language} onLanguageChange={setStoredLanguage} t={t} />
      <main>
        <section id="home" className="hero-pattern relative overflow-hidden bg-[var(--forest)] pb-12 pt-32 text-white sm:pb-16">
          <div className="hero-glow absolute inset-0" />
          <div className="section-shell relative">
            <Link href="/#reciters" className="text-xs text-white/65 transition hover:text-[#e1c98f]">{t.nav.reciters}</Link>
            {status === "success" && reciter ? (
              <div className="mt-8 flex flex-col gap-7 sm:flex-row sm:items-center">
                <ReciterPortrait reciterId={reciter.id} name={reciter.name[language]} language={language} t={t} variant="profile" />
                <div>
                  <p className="text-xs tracking-[.12em] text-[#e0cb9b]">MP3Quran.net · {formatNumber(reciter.moshaf.length, language)} {t.moshaf}</p>
                  <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{reciter.name[language]}</h1>
                  <p lang={language === "ar" ? "en" : "ar"} dir={language === "ar" ? "ltr" : "rtl"} className="mt-2 text-sm text-white/65">{reciter.name[language === "ar" ? "en" : "ar"]}</p>
                </div>
              </div>
            ) : status === "error" ? (
              <div className="mt-8"><h1 className="text-2xl font-semibold">{t.detailLoadError}</h1><button type="button" onClick={retry} className="mt-4 rounded-full border border-white/25 px-5 py-2 text-xs">{t.retry}</button></div>
            ) : status === "not-found" ? (
              <div className="mt-8"><h1 className="text-2xl font-semibold">{t.reciterNotFound}</h1><Link href="/#reciters" className="mt-4 inline-block text-sm text-white/70 underline underline-offset-4">{t.nav.reciters}</Link></div>
            ) : (
              <h1 className="mt-8 text-2xl font-semibold">{t.loadingDetail}</h1>
            )}
          </div>
        </section>
        {content}
      </main>
      <Footer language={language} t={t} />
    </div>
  );
}
