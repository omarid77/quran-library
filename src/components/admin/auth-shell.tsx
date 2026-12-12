"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useAdminMessages } from "@/lib/admin-copy";

export function AdminAuthShell({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const { language, direction, copy, toggleLanguage } = useAdminMessages();

  return (
    <main dir={direction} className="min-h-screen bg-[#092c24] px-5 py-10 text-[#163b31] sm:flex sm:items-center sm:justify-center sm:py-14">
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -left-24 top-12 h-72 w-72 rounded-full border border-[#c7a66a]/20" />
        <div className="absolute -right-20 bottom-0 h-96 w-96 rounded-full border border-[#c7a66a]/15" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(199,166,106,0.16),transparent_48%)]" />
      </div>

      <section className="relative mx-auto w-full max-w-md overflow-hidden rounded-[2rem] border border-white/10 bg-[#f7f5ef] shadow-[0_30px_100px_rgba(0,0,0,0.3)]">
        <div className="h-1.5 bg-gradient-to-r from-[#a7844b] via-[#dec796] to-[#a7844b]" />
        <div className="p-7 sm:p-10">
          <div className="mb-8 flex items-start justify-between gap-4">
            <Link href="/" className="group inline-flex items-center gap-3 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b08e52]">
              <span className="grid h-11 w-11 place-items-center rounded-2xl border border-[#c7a66a]/40 bg-[#103b30] text-lg text-[#e6cd96]" aria-hidden="true">۞</span>
              <span>
                <span className="block font-semibold tracking-wide text-[#103b30]">Quran Library</span>
                <span className="mt-0.5 block text-xs text-[#748078]">{copy.brandCaption}</span>
              </span>
            </Link>
            <button
              type="button"
              onClick={toggleLanguage}
              lang={language === "ar" ? "en" : "ar"}
              className="shrink-0 rounded-full border border-[#d7d1c2] px-3 py-2 text-xs font-semibold text-[#52665d] transition hover:border-[#b08e52] hover:text-[#103b30] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b08e52]"
            >
              {copy.language}
            </button>
          </div>

          <div className="mb-7">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#9c7b43]">Admin portal</p>
            <h1 className="text-2xl font-semibold tracking-tight text-[#103b30] sm:text-[1.75rem]">{title}</h1>
            <p className="mt-2 text-sm leading-7 text-[#65746c]">{description}</p>
          </div>

          {children}
          {footer ? <div className="mt-6 border-t border-[#e5e0d5] pt-5 text-center text-sm text-[#68776e]">{footer}</div> : null}
        </div>
      </section>
    </main>
  );
}
