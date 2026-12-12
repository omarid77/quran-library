import { getReciter } from "@/lib/mp3quran";

const cacheHeaders = { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" };

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!/^\d+$/.test(rawId) || !Number.isSafeInteger(id) || id < 1) {
    return Response.json({ error: "Invalid reciter ID" }, { status: 400 });
  }

  try {
    const reciter = await getReciter(id);
    if (!reciter) return Response.json({ error: "Reciter not found" }, { status: 404 });
    return Response.json({ reciter }, { headers: cacheHeaders });
  } catch (error) {
    console.error("MP3Quran reciter request failed", error);
    return Response.json({ error: "Reciter data is temporarily unavailable" }, { status: 502 });
  }
}
