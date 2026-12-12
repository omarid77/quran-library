"use client";

import { useEffect, useRef, useState } from "react";
import type { Language } from "@/lib/site-data";

type PublicAd = { id: string; title: string; description: string | null; image_path: string | null; business_name: string };

export function AdSlot({ placement, language, className = "" }: { placement: string; language: Language; className?: string }) {
  const [ad, setAd] = useState<PublicAd | null>(null);
  const viewed = useRef<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/ads?placement=${placement}`, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : { ad: null }))
      .then((data: { ad: PublicAd | null }) => setAd(data.ad))
      .catch(() => setAd(null));
    return () => controller.abort();
  }, [placement]);

  useEffect(() => {
    if (!ad || viewed.current === ad.id) return;
    viewed.current = ad.id;
    void fetch("/api/ads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: ad.id }),
      keepalive: true,
    }).catch(() => undefined);
  }, [ad]);

  if (!ad) return null;

  return (
    <aside aria-label={language === "ar" ? "إعلان" : "Advertisement"} className={`section-shell ${className}`}>
      <a
        href={`/api/ads/click?id=${encodeURIComponent(ad.id)}`}
        target="_blank"
        rel="sponsored noopener noreferrer"
        className="group flex flex-col overflow-hidden rounded-2xl border border-[#e3dfd3] bg-white transition hover:border-[#cbbb92] hover:shadow-[0_16px_40px_rgba(30,54,40,.08)] sm:flex-row"
      >
        {ad.image_path && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={ad.image_path} alt="" referrerPolicy="no-referrer" loading="lazy" className="h-40 w-full object-cover sm:h-auto sm:w-56" />
        )}
        <div className="flex flex-1 flex-col justify-center gap-1 p-5">
          <span className="w-fit rounded-full bg-[#f1ecdd] px-2.5 py-0.5 text-[10px] font-semibold text-[#7a5f1d]">
            {language === "ar" ? "إعلان" : "Ad"} · {ad.business_name}
          </span>
          <h3 className="mt-1 text-base font-semibold text-[var(--ink)]">{ad.title}</h3>
          {ad.description && <p className="text-sm leading-7 text-[var(--muted)]">{ad.description}</p>}
        </div>
      </a>
    </aside>
  );
}