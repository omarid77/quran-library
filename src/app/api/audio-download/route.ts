const CACHE_HEADERS = { "Cache-Control": "private, no-store" };

export async function GET(request: Request) {
  const requestedUrl = new URL(request.url).searchParams.get("url");
  if (!requestedUrl) return Response.json({ error: "Missing audio URL" }, { status: 400, headers: CACHE_HEADERS });

  let audioUrl: URL;
  try {
    audioUrl = new URL(requestedUrl);
  } catch {
    return Response.json({ error: "Invalid audio URL" }, { status: 400, headers: CACHE_HEADERS });
  }

  const trustedHost = audioUrl.hostname === "mp3quran.net" || audioUrl.hostname.endsWith(".mp3quran.net");
  const validSurahFile = /^\d{3}\.mp3$/i.test(audioUrl.pathname.split("/").pop() ?? "");
  if (audioUrl.protocol !== "https:" || !trustedHost || !validSurahFile || audioUrl.port) {
    return Response.json({ error: "Unsupported audio URL" }, { status: 400, headers: CACHE_HEADERS });
  }

  try {
    const upstream = await fetch(audioUrl);
    if (!upstream.ok || !upstream.body) {
      return Response.json({ error: "Audio file is unavailable" }, { status: upstream.status === 404 ? 404 : 502, headers: CACHE_HEADERS });
    }

    const filename = audioUrl.pathname.split("/").pop() ?? "recitation.mp3";
    return new Response(upstream.body, {
      status: 200,
      headers: {
        ...CACHE_HEADERS,
        "Content-Type": upstream.headers.get("Content-Type") ?? "audio/mpeg",
        "Content-Disposition": `attachment; filename="${filename}"`,
        ...(upstream.headers.has("Content-Length") ? { "Content-Length": upstream.headers.get("Content-Length")! } : {}),
      },
    });
  } catch (error) {
    console.error("MP3Quran audio download failed", error);
    return Response.json({ error: "Audio file is temporarily unavailable" }, { status: 502, headers: CACHE_HEADERS });
  }
}
