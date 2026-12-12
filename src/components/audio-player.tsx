"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { PlayIcon, VolumeIcon } from "@/components/icons";
import { getLanguageSnapshot, getServerLanguageSnapshot, subscribeToLanguage } from "@/lib/language-store";
import { copy, type Language } from "@/lib/site-data";

export type PlayerTrack = {
  reciterId: number;
  moshafId: number;
  surahId: number;
  reciterName: { ar: string; en: string };
  surahName: { ar: string; en: string };
  audioUrl: string;
};

type PlayerState = {
  playlist: PlayerTrack[];
  currentIndex: number;
  currentTrack: PlayerTrack | null;
  isPlaying: boolean;
  hasError: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  repeatCurrent: boolean;
  autoPlayNext: boolean;
  playQueue: (tracks: PlayerTrack[], startIndex?: number) => void;
  togglePlayback: () => void;
  next: () => void;
  previous: () => void;
  seek: (seconds: number) => void;
  setVolume: (value: number) => void;
  toggleRepeatCurrent: () => void;
  toggleAutoPlayNext: () => void;
};

const PlayerContext = createContext<PlayerState | null>(null);

export function useAudioPlayer() {
  const player = useContext(PlayerContext);
  if (!player) throw new Error("useAudioPlayer must be used inside AudioPlayerProvider");
  return player;
}

function formatTime(time: number) {
  if (!Number.isFinite(time) || time < 0) return "00:00";
  return `${Math.floor(time / 60).toString().padStart(2, "0")}:${Math.floor(time % 60).toString().padStart(2, "0")}`;
}

export function AudioPlayerProvider({ children }: { children: ReactNode }) {
  const language = useSyncExternalStore(subscribeToLanguage, getLanguageSnapshot, getServerLanguageSnapshot) as Language;
  const t = copy[language];
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playlist, setPlaylist] = useState<PlayerTrack[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.7);
  const [repeatCurrent, setRepeatCurrent] = useState(false);
  const [autoPlayNext, setAutoPlayNext] = useState(true);
  const [showPlaylist, setShowPlaylist] = useState(false);
  const currentTrack = playlist[currentIndex] ?? null;

  const failPlayback = useCallback(() => {
    setHasError(true);
    setIsPlaying(false);
  }, []);

  const playQueue = useCallback((tracks: PlayerTrack[], startIndex = 0) => {
    if (tracks.length === 0) return;
    const index = Math.max(0, Math.min(startIndex, tracks.length - 1));
    const selected = tracks[index];
    setPlaylist(tracks);
    setCurrentIndex(index);
    setCurrentTime(0);
    setDuration(0);
    setHasError(false);
    setIsPlaying(true);

    // Start in the click handler so browsers retain the user's playback gesture.
    const audio = audioRef.current;
    if (audio) {
      audio.loop = repeatCurrent;
      audio.volume = volume;
      if (audio.src !== selected.audioUrl) {
        audio.src = selected.audioUrl;
        audio.load();
      } else {
        audio.currentTime = 0;
      }
      void audio.play().catch(failPlayback);
    }
  }, [failPlayback, repeatCurrent, volume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!currentTrack) {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      return;
    }
    audio.loop = repeatCurrent;
    if (audio.src !== currentTrack.audioUrl) {
      audio.src = currentTrack.audioUrl;
      audio.load();
    }
    if (isPlaying) void audio.play().catch(failPlayback);
    else audio.pause();
  }, [currentTrack, failPlayback, isPlaying, repeatCurrent]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  const togglePlayback = useCallback(() => {
    if (!currentTrack) return;
    const audio = audioRef.current;
    if (isPlaying) {
      audio?.pause();
      setIsPlaying(false);
      return;
    }
    setHasError(false);
    setIsPlaying(true);
    if (audio) void audio.play().catch(failPlayback);
  }, [currentTrack, failPlayback, isPlaying]);

  const next = useCallback(() => {
    if (currentIndex + 1 >= playlist.length) return;
    setCurrentIndex((index) => index + 1);
    setCurrentTime(0);
    setDuration(0);
    setHasError(false);
    setIsPlaying(true);
  }, [currentIndex, playlist.length]);

  const previous = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex((index) => index - 1);
      setCurrentTime(0);
      setDuration(0);
      setHasError(false);
      setIsPlaying(true);
    } else if (audioRef.current) {
      audioRef.current.currentTime = 0;
      setCurrentTime(0);
      if (!isPlaying) togglePlayback();
    }
  }, [currentIndex, isPlaying, togglePlayback]);

  const seek = useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(seconds)) return;
    const target = Math.max(0, Math.min(seconds, duration || 0));
    audio.currentTime = target;
    setCurrentTime(target);
  }, [duration]);

  const setVolume = useCallback((value: number) => {
    const normalized = Math.max(0, Math.min(1, value));
    setVolumeState(normalized);
    if (audioRef.current) audioRef.current.volume = normalized;
  }, []);

  const handleEnded = useCallback(() => {
    if (repeatCurrent) return;
    if (autoPlayNext && currentIndex + 1 < playlist.length) {
      setCurrentIndex((index) => index + 1);
      setCurrentTime(0);
      setDuration(0);
      setHasError(false);
      setIsPlaying(true);
    } else {
      setIsPlaying(false);
    }
  }, [autoPlayNext, currentIndex, playlist.length, repeatCurrent]);

  const contextValue = useMemo<PlayerState>(() => ({
    playlist,
    currentIndex,
    currentTrack,
    isPlaying,
    hasError,
    currentTime,
    duration,
    volume,
    repeatCurrent,
    autoPlayNext,
    playQueue,
    togglePlayback,
    next,
    previous,
    seek,
    setVolume,
    toggleRepeatCurrent: () => setRepeatCurrent((value) => !value),
    toggleAutoPlayNext: () => setAutoPlayNext((value) => !value),
  }), [autoPlayNext, currentIndex, currentTime, currentTrack, duration, hasError, isPlaying, next, playQueue, playlist, previous, repeatCurrent, seek, setVolume, togglePlayback, volume]);

  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const currentReciter = currentTrack?.reciterName[language] ?? t.playerTitle;
  const currentSurah = currentTrack?.surahName[language] ?? t.playerIdle;

  const playAt = (index: number) => {
    setShowPlaylist(false);
    playQueue(playlist, index);
  };

  return (
    <PlayerContext.Provider value={contextValue}>
      {children}
      <audio
        ref={audioRef}
        preload="none"
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => { setDuration(Number.isFinite(event.currentTarget.duration) ? event.currentTarget.duration : 0); setCurrentTime(0); }}
        onEnded={handleEnded}
        onError={() => { if (currentTrack) failPlayback(); }}
      />
      <aside aria-label={t.playerTitle} className="fixed inset-x-0 bottom-0 z-50 border-t border-[#e8e4d8] bg-[#fffefa]/95 shadow-[0_-10px_35px_rgba(29,50,39,.10)] backdrop-blur-xl">
        {showPlaylist && (
          <section aria-label={t.playlist} className="absolute inset-x-0 bottom-full max-h-[45vh] overflow-y-auto border border-[#e6e1d4] bg-[#fffefa] shadow-xl">
            <div className="section-shell py-3">
              <h2 className="mb-2 text-sm font-semibold text-[var(--ink)]">{t.playlist} <span className="text-xs font-normal text-[var(--muted)]">({playlist.length})</span></h2>
              {playlist.length === 0 ? <p className="py-5 text-sm text-[var(--muted)]">{t.emptyPlaylist}</p> : (
                <ol className="space-y-1">
                  {playlist.map((track, index) => {
                    const active = index === currentIndex;
                    return <li key={`${track.reciterId}-${track.moshafId}-${track.surahId}`}><button type="button" onClick={() => playAt(index)} aria-current={active ? "true" : undefined} className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-start text-sm transition ${active ? "bg-[#e9eee8] text-[var(--forest)]" : "text-[var(--ink)] hover:bg-[var(--paper)]"}`}><span className="w-8 text-xs tabular-nums">{String(index + 1).padStart(2, "0")}</span><span className="min-w-0 flex-1 truncate">{track.surahName[language]}</span><span className="truncate text-xs text-[var(--muted)]">{track.reciterName[language]}</span>{active && <span className="text-xs" aria-label={t.playerPlaying}>●</span>}</button></li>;
                  })}
                </ol>
              )}
            </div>
          </section>
        )}
        <div className="section-shell py-2.5 sm:py-3">
          <div className="flex items-center gap-2 sm:gap-3">
            <button type="button" onClick={previous} disabled={!currentTrack} aria-label={t.previous} title={t.previous} className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[var(--ink)] hover:bg-[var(--paper)] disabled:opacity-35">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true"><path d="M6 5h2v14H6zm12 0v14L8.5 12 18 5Z" /></svg>
            </button>
            <button type="button" onClick={togglePlayback} disabled={!currentTrack} aria-label={isPlaying ? (language === "ar" ? "إيقاف مؤقت" : "Pause") : (language === "ar" ? "تشغيل" : "Play")} aria-pressed={isPlaying} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--forest)] text-white transition hover:bg-[#1b5443] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--forest)] disabled:opacity-40">
              <PlayIcon playing={isPlaying} className="h-5 w-5" />
            </button>
            <button type="button" onClick={next} disabled={!currentTrack || currentIndex >= playlist.length - 1} aria-label={t.next} title={t.next} className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[var(--ink)] hover:bg-[var(--paper)] disabled:opacity-35">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true"><path d="M16 5h2v14h-2zM6 5l9.5 7L6 19z" /></svg>
            </button>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-[var(--ink)] sm:text-sm">{currentSurah}</p>
              <p className="truncate text-[10px] text-[var(--muted)]">{currentReciter}{currentTrack ? ` · ${hasError ? t.playerError : isPlaying ? t.playerPlaying : t.playerPaused}` : ""}</p>
            </div>
            <button type="button" onClick={() => setShowPlaylist((value) => !value)} aria-expanded={showPlaylist} aria-label={t.playlist} title={t.playlist} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-[var(--ink)] hover:bg-[var(--paper)]">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M4 6h12M4 12h12M4 18h8M19 5v12.5a2.5 2.5 0 1 1-2.5-2.5H19" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            <button type="button" onClick={() => setRepeatCurrent((value) => !value)} aria-label={t.repeatCurrent} title={t.repeatCurrent} aria-pressed={repeatCurrent} className={`hidden h-9 w-9 shrink-0 place-items-center rounded-lg md:grid ${repeatCurrent ? "bg-[#e9eee8] text-[var(--forest)]" : "text-[var(--ink)] hover:bg-[var(--paper)]"}`}>
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="m17 2 4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4m14-1v2a3 3 0 0 1-3 3H3" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            <button type="button" onClick={() => setAutoPlayNext((value) => !value)} aria-label={t.autoPlayNext} title={t.autoPlayNext} aria-pressed={autoPlayNext} className={`hidden h-9 w-9 shrink-0 place-items-center rounded-lg lg:grid ${autoPlayNext ? "bg-[#e9eee8] text-[var(--forest)]" : "text-[var(--muted)] hover:bg-[var(--paper)]"}`}>
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true"><path d="M5 4.5c0-.8.9-1.3 1.6-.9l11 7a1.7 1.7 0 0 1 0 2.8l-11 7A1.1 1.1 0 0 1 5 19.5v-15ZM19 5h2v14h-2z" /></svg>
            </button>
            <label className="hidden items-center gap-2 md:flex">
              <VolumeIcon className="h-5 w-5 text-[#65776a]" />
              <span className="sr-only">{t.volume}</span>
              <input aria-label={t.volume} type="range" min="0" max="1" step="0.01" value={volume} onChange={(event) => { const value = Number(event.target.value); setVolumeState(value); if (audioRef.current) audioRef.current.volume = value; }} className="h-1 w-20 cursor-pointer accent-[#527b65]" />
            </label>
          </div>
          <div className="mt-1.5 flex items-center gap-2">
            <span className="w-10 text-end text-[9px] tabular-nums text-[#858c83]">{formatTime(currentTime)}</span>
            <label className="flex-1">
              <span className="sr-only">{t.seek}</span>
              <input aria-label={t.seek} type="range" min="0" max={duration || 1} step="0.25" value={Math.min(currentTime, duration || 1)} onChange={(event) => { const value = Number(event.target.value); if (audioRef.current && duration) audioRef.current.currentTime = value; setCurrentTime(value); }} disabled={!currentTrack || duration === 0} className="h-1 w-full cursor-pointer accent-[#527b65] disabled:cursor-default" style={{ background: `linear-gradient(to right, #527b65 ${progress}%, #e7e5dc ${progress}%)` }} />
            </label>
            <span className="w-10 text-[9px] tabular-nums text-[#858c83]">{formatTime(duration)}</span>
            <span className="hidden text-[10px] text-[#858c83] md:inline">{playlist.length ? `${currentIndex + 1}/${playlist.length}` : ""}</span>
          </div>
          <div className="mt-1 flex gap-3 md:hidden">
            <button type="button" onClick={() => setRepeatCurrent((value) => !value)} aria-label={t.repeatCurrent} aria-pressed={repeatCurrent} className={`rounded-md px-2 py-1 text-[10px] ${repeatCurrent ? "bg-[#e9eee8] text-[var(--forest)]" : "text-[var(--muted)]"}`}>{t.repeatCurrent}</button>
            <button type="button" onClick={() => setAutoPlayNext((value) => !value)} aria-label={t.autoPlayNext} aria-pressed={autoPlayNext} className={`rounded-md px-2 py-1 text-[10px] ${autoPlayNext ? "bg-[#e9eee8] text-[var(--forest)]" : "text-[var(--muted)]"}`}>{t.autoPlayNext}</button>
          </div>
        </div>
      </aside>
    </PlayerContext.Provider>
  );
}
