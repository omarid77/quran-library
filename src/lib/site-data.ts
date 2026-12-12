export type Language = "ar" | "en";

export type SiteCopy = {
  nav: { home: string; reciters: string; surahs: string; about: string };
  languageLabel: string;
  heroEyebrow: string;
  heroTitle: string;
  heroTitleAccent: string;
  heroEnglish: string;
  heroEnglishAccent: string;
  heroDescription: string;
  explore: string;
  listenNow: string;
  searchTitle: string;
  searchDescription: string;
  searchPlaceholder: string;
  featuredEyebrow: string;
  featuredTitle: string;
  featuredDescription: string;
  listen: string;
  sourceLabel: string;
  noResults: string;
  noReciters: string;
  noSurahs: string;
  loadingReciters: string;
  reciterError: string;
  retry: string;
  resultCount: string;
  viewAll: string;
  showLess: string;
  missingImage: string;
  surahsEyebrow: string;
  surahsTitle: string;
  surahsDescription: string;
  verses: string;
  playerPlaying: string;
  playerPaused: string;
  playerIdle: string;
  playerError: string;
  playerTitle: string;
  previous: string;
  next: string;
  volume: string;
  seek: string;
  repeatCurrent: string;
  autoPlayNext: string;
  playlist: string;
  emptyPlaylist: string;
  playAll: string;
  photoSource: string;
  photoLicense: string;
  footerAbout: string;
  footerCopyright: string;
  moshaf: string;
  availableSurahs: string;
  playSurah: string;
  downloadMp3: string;
  selectMoshaf: string;
  reciterNotFound: string;
  detailLoadError: string;
  loadingDetail: string;
  emptyMoshaf: string;
  surahDataError: string;
  featuredSurahIds: number[];
};

export const copy: Record<Language, SiteCopy> = {
  ar: {
    nav: { home: "الرئيسية", reciters: "القراء", surahs: "السور القرآنية", about: "عن المكتبة" },
    languageLabel: "English",
    heroEyebrow: "مساحة للسكينة والتدبّر",
    heroTitle: "القرآن الكريم...",
    heroTitleAccent: "تلاوات تلامس القلب",
    heroEnglish: "The Holy Quran,",
    heroEnglishAccent: "recitations that move the heart",
    heroDescription: "اكتشف مكتبة تجمع القرّاء والسور القرآنية في تجربة هادئة، صُممت لتكون أقرب إلى لحظاتك مع القرآن.",
    explore: "استكشف القراء",
    listenNow: "استمع الآن",
    searchTitle: "صوتٌ تبحث عنه",
    searchDescription: "ابحث عن قارئك المفضّل أو استكشف أسماء المكتبة.",
    searchPlaceholder: "اكتب اسم القارئ...",
    featuredEyebrow: "أصوات ملهمة",
    featuredTitle: "قرّاء تستحق أن تكتشفهم",
    featuredDescription: "اكتشف القراء والمصاحف المتاحة من مكتبة MP3Quran.",
    listen: "استمع",
    sourceLabel: "MP3Quran.net",
    noResults: "لا توجد أسماء تطابق بحثك. جرّب كلمة أخرى.",
    noReciters: "لا توجد بيانات قراء متاحة حالياً.",
    noSurahs: "لا توجد بيانات للسور متاحة حالياً.",
    loadingReciters: "جارٍ تحميل قائمة القراء...",
    reciterError: "تعذر تحميل القراء الآن. تحقق من اتصالك ثم أعد المحاولة.",
    retry: "إعادة المحاولة",
    resultCount: "قارئ متاح",
    viewAll: "عرض جميع القراء",
    showLess: "عرض عدد أقل",
    missingImage: "لا تتوفر صورة موثقة",
    surahsEyebrow: "من آيات الذكر الحكيم",
    surahsTitle: "سور قريبة إلى القلب",
    surahsDescription: "تعرّف على مجموعة مختارة من سور القرآن الكريم.",
    verses: "آية",
    playerPlaying: "يُشغّل الآن",
    playerPaused: "متوقف مؤقتاً",
    playerIdle: "اختر قارئاً لبدء الاستماع",
    playerError: "تعذر تشغيل هذا الملف الصوتي",
    playerTitle: "حالة المشغّل",
    previous: "السابق",
    next: "التالي",
    volume: "مستوى الصوت",
    seek: "موضع التشغيل",
    repeatCurrent: "تكرار السورة الحالية",
    autoPlayNext: "تشغيل السورة التالية تلقائياً",
    playlist: "قائمة التشغيل",
    emptyPlaylist: "اختر قارئاً أو سورة لإضافة مقاطع إلى القائمة.",
    playAll: "تشغيل جميع السور",
    photoSource: "مصدر الصورة",
    photoLicense: "الترخيص",
    footerAbout: "مساحة رقمية للتعرّف على القراء والسور القرآنية، بهدوء ووضوح.",
    footerCopyright: "جميع الحقوق محفوظة",
    moshaf: "المصحف والرواية",
    availableSurahs: "السور المتاحة",
    playSurah: "تشغيل السورة",
    downloadMp3: "تحميل MP3",
    selectMoshaf: "اختر المصحف",
    reciterNotFound: "لم نعثر على هذا القارئ في مصدر البيانات.",
    detailLoadError: "تعذر تحميل بيانات القارئ. أعد المحاولة.",
    loadingDetail: "جارٍ تحميل بيانات القارئ...",
    emptyMoshaf: "لا توجد مصاحف أو سور متاحة لهذا القارئ حالياً.",
    surahDataError: "تعذر تحميل أسماء السور. أعد المحاولة.",
    featuredSurahIds: [1, 2, 18, 36, 55, 67],
  },
  en: {
    nav: { home: "Home", reciters: "Reciters", surahs: "Surahs", about: "About" },
    languageLabel: "العربية",
    heroEyebrow: "A space for stillness and reflection",
    heroTitle: "The Holy Quran,",
    heroTitleAccent: "recitations that move the heart",
    heroEnglish: "القرآن الكريم...",
    heroEnglishAccent: "تلاوات تلامس القلب",
    heroDescription: "Discover a thoughtful library of reciters and surahs, designed to bring a little more calm to your moments with the Quran.",
    explore: "Explore reciters",
    listenNow: "Listen now",
    searchTitle: "Find a voice",
    searchDescription: "Search the live MP3Quran reciter catalog.",
    searchPlaceholder: "Search reciters...",
    featuredEyebrow: "Voices to discover",
    featuredTitle: "Discover Quran reciters",
    featuredDescription: "Browse real reciters and available mushafs from MP3Quran.",
    listen: "Listen",
    sourceLabel: "MP3Quran.net",
    noResults: "No profiles match that search. Try another term.",
    noReciters: "No reciter data is available right now.",
    noSurahs: "No surah data is available right now.",
    loadingReciters: "Loading reciters...",
    reciterError: "Reciters could not be loaded. Check your connection and try again.",
    retry: "Try again",
    resultCount: "reciters available",
    viewAll: "Show all reciters",
    showLess: "Show fewer",
    missingImage: "No verified image available",
    surahsEyebrow: "Verses for reflection",
    surahsTitle: "Surahs close to the heart",
    surahsDescription: "Explore a small selection from the Holy Quran.",
    verses: "verses",
    playerPlaying: "Playing now",
    playerPaused: "Paused",
    playerIdle: "Choose a reciter to start listening",
    playerError: "This audio file could not be played",
    playerTitle: "Player status",
    previous: "Previous",
    next: "Next",
    volume: "Volume",
    seek: "Playback position",
    repeatCurrent: "Repeat current surah",
    autoPlayNext: "Auto-play next surah",
    playlist: "Playlist",
    emptyPlaylist: "Choose a reciter or surah to add tracks to the playlist.",
    playAll: "Play all available surahs",
    photoSource: "Photo source",
    photoLicense: "License",
    footerAbout: "A calm digital space to discover Quran reciters and surahs.",
    footerCopyright: "All rights reserved",
    moshaf: "Mushaf and riwayah",
    availableSurahs: "Available surahs",
    playSurah: "Play surah",
    downloadMp3: "Download MP3",
    selectMoshaf: "Choose a mushaf",
    reciterNotFound: "This reciter was not found in the data source.",
    detailLoadError: "Reciter details could not be loaded. Try again.",
    loadingDetail: "Loading reciter details...",
    emptyMoshaf: "No mushafs or surahs are currently available for this reciter.",
    surahDataError: "Surah names could not be loaded. Try again.",
    featuredSurahIds: [1, 2, 18, 36, 55, 67],
  },
};


