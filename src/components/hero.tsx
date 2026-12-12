import type { Language, SiteCopy } from "@/lib/site-data";
import { ArrowIcon, MarkIcon, PlayIcon } from "@/components/icons";

type Props = { language: Language; t: SiteCopy; onPlay: () => void };

export function Hero({ language, t, onPlay }: Props) {
  return (
    <section id="home" className="hero-pattern relative isolate min-h-[660px] overflow-hidden bg-[var(--forest)] text-white sm:min-h-[710px]">
      <div className="hero-glow absolute inset-0 -z-10" />
      <div className="pointer-events-none absolute -end-40 top-36 -z-10 h-[440px] w-[440px] rounded-full border border-[#d9c18b]/10 sm:end-[6%] sm:top-32 sm:h-[520px] sm:w-[520px]">
        <div className="ornament-ring absolute inset-8" />
        <div className="ornament-ring absolute inset-16" />
        <div className="absolute inset-[31%] rounded-full bg-[#d9c18b]/[.05] blur-3xl" />
      </div>
      <div className="section-shell relative flex min-h-[660px] items-center pt-24 sm:min-h-[710px]">
        <div className="grid w-full items-center gap-12 py-16 lg:grid-cols-[1.15fr_.85fr] lg:gap-8 lg:py-20">
          <div className="fade-up max-w-[660px]">
            <div className="mb-7 flex items-center gap-3 text-xs tracking-wide text-[#e0cb9b] sm:text-sm">
              <span className="h-px w-8 bg-[#d0b276]" />{t.heroEyebrow}
            </div>
            <h1 className="text-[2.5rem] font-semibold leading-[1.5] tracking-[-.045em] sm:text-5xl sm:leading-[1.45] lg:text-[3.5rem]">
              <span className="block">{t.heroTitle}</span>
              <span className="block text-[#dec58d]">{t.heroTitleAccent}</span>
            </h1>
            <p lang={language === "ar" ? "en" : "ar"} dir={language === "ar" ? "ltr" : "rtl"} className="mt-4 max-w-xl text-lg font-light leading-relaxed text-white/65 sm:text-xl">
              {t.heroEnglish} <span className="text-white/85">{t.heroEnglishAccent}</span>
            </p>
            <p className="mt-6 max-w-lg text-sm leading-8 text-white/65 sm:text-base">{t.heroDescription}</p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <a href="#reciters" className="group inline-flex h-12 items-center gap-3 rounded-full bg-[#d8bf8a] px-6 text-sm font-semibold text-[#153b30] shadow-lg shadow-black/10 transition hover:bg-[#ead9ad] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
                {t.explore}<ArrowIcon className={`h-4 w-4 transition-transform group-hover:translate-x-1 ${language === "ar" ? "rotate-180 group-hover:-translate-x-1" : ""}`} />
              </a>
              <button type="button" onClick={onPlay} className="inline-flex h-12 items-center gap-3 rounded-full border border-white/20 px-5 text-sm text-white transition hover:border-white/50 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
                <span className="grid h-7 w-7 place-items-center rounded-full border border-white/40"><PlayIcon className="h-3.5 w-3.5" /></span>{t.listenNow}
              </button>
            </div>
          </div>
          <div className="fade-up fade-up-delay relative hidden min-h-[380px] items-center justify-center lg:flex" aria-hidden="true">
            <div className="ornament-ring absolute h-[330px] w-[330px]" />
            <div className="ornament-ring absolute h-[275px] w-[275px]" />
            <div className="absolute h-[220px] w-[220px] rounded-full bg-[#d6bd83]/[.06] blur-2xl" />
            <div className="relative grid h-44 w-44 place-items-center rounded-full border border-[#d6bd83]/30 bg-[#0e352b]/80 shadow-[0_0_80px_rgba(215,189,135,.10)]">
              <MarkIcon className="h-24 w-24 text-[#ddc991]" />
            </div>
            <div className="absolute bottom-8 start-4 h-px w-20 bg-gradient-to-r from-transparent to-[#d6bd83]/60" />
            <div className="absolute end-7 top-8 h-px w-24 bg-gradient-to-l from-transparent to-[#d6bd83]/60" />
            <span className="absolute bottom-0 text-xs tracking-[.3em] text-[#d5c291]/50">{language === "ar" ? "سَكِينَة · تَدَبُّر · نُور" : "STILLNESS · REFLECTION · LIGHT"}</span>
          </div>
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[var(--paper)] to-transparent" />
    </section>
  );
}
