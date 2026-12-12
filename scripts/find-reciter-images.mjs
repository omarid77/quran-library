
const API = "https://commons.wikimedia.org/w/api.php";
const RECITERS_API = "https://mp3quran.net/api/v3/reciters?language=ar";

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function getReciters() {
  const response = await fetch(RECITERS_API);
  if (!response.ok) throw new Error("تعذر تحميل قائمة القراء");
  const data = await response.json();
  return data.reciters.slice(0, 5);
}

async function searchImage(reciter) {
  const params = new URLSearchParams({
    action: "query",
    generator: "search",
    gsrsearch: `"${reciter.name}"`,
    gsrnamespace: "6",
    gsrlimit: "5",
    prop: "imageinfo",
    iiprop: "url|extmetadata",
    iiurlwidth: "600",
    format: "json",
    origin: "*"
  });

  const response = await fetch(`${API}?${params}`, {
    headers: {
      "User-Agent": "QuranLibrary/1.0 (reciter image research)"
    }
  });

  if (!response.ok) throw new Error("فشل البحث في Wikimedia");

  const data = await response.json();
  const pages = Object.values(data.query?.pages ?? {});

  return pages.map(page => {
    const info = page.imageinfo?.[0];
    const meta = info?.extmetadata ?? {};

    return {
      title: page.title,
      imageUrl: info?.thumburl ?? info?.url,
      sourceUrl: info?.descriptionurl,
      license: meta.LicenseShortName?.value ?? null,
      artist: meta.Artist?.value ?? null,
      credit: meta.Credit?.value ?? null
    };
  });
}

async function main() {
  console.log("جاري تحميل قائمة القراء...\n");

  const reciters = await getReciters();
  const results = [];

  for (const reciter of reciters) {
    console.log(`البحث عن: ${reciter.name}`);

    try {
      const images = await searchImage(reciter);

      results.push({
        reciterId: reciter.id,
        reciterName: reciter.name,
        candidates: images
      });

      console.log(`تم العثور على ${images.length} نتيجة`);
    } catch (error) {
      console.log(`تعذر البحث عن ${reciter.name}: ${error.message}`);
      results.push({
        reciterId: reciter.id,
        reciterName: reciter.name,
        candidates: [],
        error: error.message
      });
    }

    await delay(500);
  }

  const fs = await import("node:fs/promises");

  await fs.writeFile(
    "scripts/reciter-image-candidates.json",
    JSON.stringify(results, null, 2),
    "utf8"
  );

  console.log("\nانتهى البحث!");
  console.log("تم حفظ النتائج في:");
  console.log("scripts/reciter-image-candidates.json");
  console.log("\nتنبيه: النتائج مرشحة للمراجعة وليست صوراً معتمدة بعد.");
}

main().catch(console.error);
