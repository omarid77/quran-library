import Image from "next/image";
import type { Language, SiteCopy } from "@/lib/site-data";
import { getReciterImage } from "@/lib/reciter-images";
import { MarkIcon } from "@/components/icons";

type Props = {
  reciterId: number;
  name: string;
  language: Language;
  t: SiteCopy;
  variant: "card" | "profile";
  tone?: "sage" | "sand" | "olive" | "clay";
};

export function ReciterPortrait({ reciterId, name, language, t, variant, tone = "sage" }: Props) {
  const image = getReciterImage(reciterId);

  if (variant === "card") {
    return (
      <figure className={`reciter-art reciter-art-${tone} relative grid h-[190px] place-items-center overflow-hidden`}>
        {image ? (
          <Image src={image.src} alt={image.alt[language]} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" className="object-cover" />
        ) : (
          <>
            <div className="art-ring absolute h-36 w-36 rounded-full border" />
            <div className="art-ring absolute h-28 w-28 rounded-full border" />
            <div aria-hidden="true" className="relative grid h-[76px] w-[76px] place-items-center rounded-full border border-white/60 bg-white/30 text-3xl font-light text-white shadow-lg backdrop-blur-sm">
              <MarkIcon className="absolute h-12 w-12 opacity-35" />
              <span className="relative">{name.charAt(0)}</span>
            </div>
          </>
        )}
        {image && (
          <figcaption className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/65 to-transparent px-4 pb-3 pt-8 text-[10px] text-white/90">
            <Attribution image={image} t={t} />
          </figcaption>
        )}
      </figure>
    );
  }

  return (
    <figure className="flex shrink-0 flex-col items-center gap-2">
      <div className="relative grid h-28 w-28 place-items-center overflow-hidden rounded-full border border-[#d7bd87]/40 bg-white/5 text-[#d7bd87]">
        {image ? (
          <Image src={image.src} alt={image.alt[language]} fill sizes="112px" className="object-cover" />
        ) : (
          <>
            <div className="ornament-ring absolute inset-2" />
            <MarkIcon className="h-14 w-14" />
            <span aria-hidden="true" className="absolute bottom-5 text-lg font-semibold">{name.charAt(0)}</span>
          </>
        )}
      </div>
      {image && <figcaption className="max-w-44 text-center text-[10px] text-white/70"><Attribution image={image} t={t} /></figcaption>}
    </figure>
  );
}

function Attribution({ image, t }: { image: NonNullable<ReturnType<typeof getReciterImage>>; t: SiteCopy }) {
  return (
    <span>
      {t.photoSource}: <a href={image.sourceUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2">{image.sourceName}</a>
      {" · "}{t.photoLicense}: <a href={image.licenseUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2">{image.licenseName}</a>
    </span>
  );
}
