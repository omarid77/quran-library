"use client";

import Link from "next/link";
import { logoutAdminAction } from "@/app/admin/actions";
import { useAdminMessages } from "@/lib/admin-copy";

export function AdminHome({ email }: { email: string }) {
  const { copy, direction } = useAdminMessages();

  return (
    <main dir={direction} className="min-h-screen bg-[#f7f5ef] px-5 py-10 text-[#163b31] sm:py-16">
      <div className="mx-auto max-w-3xl">
        <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <Link href="/" className="font-semibold tracking-wide text-[#103b30]">Quran Library</Link>
          <Link href="/" className="text-sm font-medium text-[#718078] underline-offset-4 hover:text-[#9c7b43] hover:underline">{copy.returnSite}</Link>
        </header>

        <section className="overflow-hidden rounded-[2rem] border border-[#e6e1d6] bg-white shadow-[0_18px_55px_rgba(22,59,49,0.08)]">
          <div className="h-2 bg-gradient-to-r from-[#103b30] via-[#c7a66a] to-[#103b30]" />
          <div className="p-7 sm:p-10">
            <div className="mb-8 grid h-14 w-14 place-items-center rounded-2xl bg-[#103b30] text-2xl text-[#e6cd96]" aria-hidden="true">۞</div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9c7b43]">Admin portal</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#103b30]">{copy.dashboardGreeting}</h1>
            <p className="mt-3 max-w-xl text-sm leading-7 text-[#68776e]">{copy.dashboardDescription}</p>

            <div className="mt-8 rounded-2xl bg-[#f7f5ef] p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8a7959]">{copy.adminEmail}</p>
              <p className="mt-2 break-all text-sm font-medium text-[#163b31]" dir="ltr">{email}</p>
            </div>

            <Link href="/admin/ads" className="mt-7 inline-flex min-h-12 items-center justify-center rounded-xl bg-[#103b30] px-5 py-3 text-sm font-semibold text-[#fffdf7] hover:bg-[#174c3d]">
              {copy.language === "English" ? "الإعلانات" : "Advertisements"}
            </Link>

            <form action={logoutAdminAction} className="mt-7">
              <button type="submit" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[#d4c7a8] px-5 py-3 text-sm font-semibold text-[#725b31] transition hover:bg-[#f7f2e8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b08e52]">
                {copy.logout}
              </button>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}
