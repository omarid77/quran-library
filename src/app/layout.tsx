
import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { LanguageDirection } from "@/components/language-direction";
import { AudioPlayerProvider } from "@/components/audio-player";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Quran Library | مكتبة القرآن الكريم",
    template: "%s | Quran Library",
  },
  description:
    "اكتشف مكتبة القرآن الكريم، مساحة هادئة للتعرّف على القراء والسور والاستماع إلى التلاوات.",
  applicationName: "Quran Library",
  keywords: ["القرآن الكريم", "تلاوات", "قراء القرآن", "Quran recitations"],
  openGraph: {
    title: "Quran Library | مكتبة القرآن الكريم",
    description: "مساحة هادئة لاكتشاف القراء والسور القرآنية.",
    type: "website",
    locale: "ar",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <LanguageDirection>
          <AudioPlayerProvider>
            {children}
          </AudioPlayerProvider>
        </LanguageDirection>

        <Analytics />
      </body>
    </html>
  );
}
