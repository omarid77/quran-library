import { cacheLife } from "next/cache";

const API_BASE = "https://mp3quran.net/api/v3";

type ApiMoshaf = {
  id: number;
  name: string;
  rewaya_id?: number;
  server: string;
  surah_total: number;
  moshaf_type: number;
  surah_list: string;
};

type ApiReciter = { id: number; name: string; letter?: string; moshaf: ApiMoshaf[] };
type ApiSurah = { id: number; name: string; start_page?: number; end_page?: number };

export type Language = "ar" | "en";

export type Moshaf = {
  id: number;
  name: { ar: string; en: string };
  rewayaId: number | null;
  moshafType: number;
  audioBase: string;
  surahIds: number[];
  tracks: { surahId: number; url: string }[];
};

export type Reciter = {
  id: number;
  name: { ar: string; en: string };
  letter: string;
  moshaf: Moshaf[];
};

export type Surah = {
  id: number;
  name: { ar: string; en: string };
  ayahCount: number;
  startPage?: number;
  endPage?: number;
};

// MP3Quran v3 /suwar omits verse counts; this table uses the standard Kufi count.
const ayahCounts = [
  7, 286, 200, 176, 120, 165, 206, 75, 129, 109, 123, 111, 43, 52, 99, 128, 111, 110,
  98, 135, 112, 78, 118, 64, 77, 227, 93, 88, 69, 60, 34, 30, 73, 54, 45, 83, 182, 88,
  75, 85, 54, 53, 89, 59, 37, 35, 38, 29, 18, 45, 60, 49, 62, 55, 78, 96, 29, 22, 24,
  13, 14, 11, 11, 18, 12, 12, 30, 52, 52, 44, 28, 28, 20, 56, 40, 31, 50, 40, 46, 42,
  29, 19, 36, 25, 22, 17, 19, 26, 30, 20, 15, 21, 11, 8, 8, 19, 5, 8, 8, 11, 11, 8, 3,
  9, 5, 4, 7, 3, 6, 3, 5, 4, 5, 6,
];

async function fetchEndpoint<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE}/${path}`, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(15_000),
  });

  if (!response.ok) {
    throw new Error(`MP3Quran API returned ${response.status} for ${path}`);
  }

  return (await response.json()) as T;
}

function parseSurahIds(list: string): number[] {
  return [...new Set(list.split(",").map((value) => Number(value.trim())).filter((id) => Number.isInteger(id) && id >= 1 && id <= 114))];
}

export function getSurahAudioUrl(audioBase: string, surahId: number): string | null {
  try {
    const base = new URL(audioBase);
    if (base.protocol !== "https:" || !(base.hostname === "mp3quran.net" || base.hostname.endsWith(".mp3quran.net")) || !Number.isInteger(surahId) || surahId < 1 || surahId > 114) {
      return null;
    }
    if (!base.pathname.endsWith("/")) base.pathname += "/";
    return new URL(`${String(surahId).padStart(3, "0")}.mp3`, base).toString();
  } catch {
    return null;
  }
}

export async function getReciterCatalog(): Promise<Reciter[]> {
  "use cache";
  cacheLife("hours");

  const [arabicResponse, englishResponse] = await Promise.all([
    fetchEndpoint<{ reciters: ApiReciter[] }>("reciters?language=ar"),
    fetchEndpoint<{ reciters: ApiReciter[] }>("reciters?language=eng"),
  ]);
  if (!Array.isArray(arabicResponse.reciters) || !Array.isArray(englishResponse.reciters)) {
    throw new Error("MP3Quran API returned an invalid reciters response");
  }

  const englishById = new Map(englishResponse.reciters.map((reciter) => [reciter.id, reciter]));
  return arabicResponse.reciters.map((reciter) => {
    const englishReciter = englishById.get(reciter.id);
    const englishMoshafById = new Map((englishReciter?.moshaf ?? []).map((moshaf) => [moshaf.id, moshaf]));

    return {
      id: reciter.id,
      name: { ar: reciter.name, en: englishReciter?.name ?? reciter.name },
      letter: reciter.letter ?? reciter.name.charAt(0),
      moshaf: (Array.isArray(reciter.moshaf) ? reciter.moshaf : []).map((moshaf) => {
        const surahIds = parseSurahIds(moshaf.surah_list);
        return {
          id: moshaf.id,
          name: { ar: moshaf.name, en: englishMoshafById.get(moshaf.id)?.name ?? moshaf.name },
          rewayaId: moshaf.rewaya_id ?? null,
          moshafType: moshaf.moshaf_type,
          audioBase: moshaf.server,
          surahIds,
          tracks: surahIds.flatMap((surahId) => {
            const url = getSurahAudioUrl(moshaf.server, surahId);
            return url ? [{ surahId, url }] : [];
          }),
        };
      }),
    };
  });
}

export async function getReciter(id: number): Promise<Reciter | null> {
  const reciters = await getReciterCatalog();
  return reciters.find((reciter) => reciter.id === id) ?? null;
}

export async function getSurahCatalog(): Promise<Surah[]> {
  "use cache";
  cacheLife("hours");

  const [arabicResponse, englishResponse] = await Promise.all([
    fetchEndpoint<{ suwar: ApiSurah[] }>("suwar?language=ar"),
    fetchEndpoint<{ suwar: ApiSurah[] }>("suwar?language=eng"),
  ]);
  if (!Array.isArray(arabicResponse.suwar) || !Array.isArray(englishResponse.suwar)) {
    throw new Error("MP3Quran API returned an invalid surahs response");
  }

  const englishById = new Map(englishResponse.suwar.map((surah) => [surah.id, surah]));
  return arabicResponse.suwar.flatMap((surah) => {
    const count = ayahCounts[surah.id - 1];
    if (!Number.isInteger(surah.id) || !surah.name || !count) return [];
    return [{
      id: surah.id,
      name: { ar: surah.name.trim(), en: englishById.get(surah.id)?.name.trim() ?? surah.name.trim() },
      ayahCount: count,
      startPage: surah.start_page,
      endPage: surah.end_page,
    }];
  });
}

export function languageFromQuery(value: string | null): Language | null {
  if (value === null || value === "ar") return "ar";
  if (value === "en" || value === "eng") return "en";
  return null;
}
