export type ReciterImage = {
  src: `/images/reciters/${string}`;
  alt: { ar: string; en: string };
  sourceName: string;
  sourceUrl: string;
  licenseName: string;
  licenseUrl: string;
};

/** Add an entry only when its image source and license have been verified. */
export const reciterImages: Readonly<Record<number, ReciterImage>> = {
  102: {
    src: "/images/reciters/Maher_Al_Mueaqly.png",
    alt: {
      ar: "الشيخ ماهر المعيقلي",
      en: "Sheikh Maher Al Mueaqly",
    },
    sourceName: "Wikimedia Commons",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Maher_Al_Mueaqly.png",
    licenseName: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
  },
};

export function getReciterImage(reciterId: number) {
  return reciterImages[reciterId] ?? null;
}