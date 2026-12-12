import { getReciterCatalog, languageFromQuery } from "@/lib/mp3quran";

const cacheHeaders = { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" };

export async function GET(request: Request) {
  const language = languageFromQuery(new URL(request.url).searchParams.get("language"));
  if (!language) return Response.json({ error: "Unsupported language" }, { status: 400 });

  try {
    const reciters = await getReciterCatalog();
    return Response.json({ reciters, language }, { headers: cacheHeaders });
  } catch (error) {
    console.error("MP3Quran reciters request failed", error);
    return Response.json({ error: "Reciter data is temporarily unavailable" }, { status: 502 });
  }
}
