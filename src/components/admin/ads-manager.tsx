"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { useAdminMessages } from "@/lib/admin-copy";
import { saveAdAction, setAdStatusAction, togglePlacementAction } from "@/app/admin/ads-actions";
import type { AdActionState, AdErrorCode, AdPlacement, AdStatus, Advertisement } from "@/lib/ads";

const text = {
  ar: {
    back: "لوحة الإدارة",
    title: "الإعلانات",
    placements: "أماكن الإعلانات",
    on: "مفعّل",
    off: "معطّل",
    enable: "تفعيل",
    disable: "تعطيل",
    newAd: "إعلان جديد",
    editAd: "تعديل الإعلان",
    business: "اسم النشاط",
    adTitle: "العنوان",
    description: "الوصف (حتى 500 حرف)",
    imageUrl: "رابط الصورة (https، اختياري)",
    targetUrl: "رابط الوجهة (https)",
    placement: "المكان",
    startDate: "من تاريخ",
    endDate: "إلى تاريخ",
    saveDraft: "حفظ كمسودة",
    publish: "حفظ ونشر",
    save: "حفظ التعديلات",
    cancelEdit: "إلغاء التعديل",
    saved: "تم الحفظ.",
    approve: "نشر",
    pause: "إيقاف",
    reject: "رفض",
    toDraft: "مسودة",
    reasonPlaceholder: "سبب الرفض",
    edit: "تعديل",
    all: "كل الحالات",
    noAds: "لا توجد إعلانات.",
    loadError: "تعذر تحميل البيانات.",
    expiredNote: "انتهت مدته",
    statuses: { draft: "مسودة", pending: "قيد المراجعة", approved: "منشور", rejected: "مرفوض", paused: "موقوف", expired: "منتهي" },
    errors: {
      forbidden: "غير مصرّح لك بهذه العملية.",
      invalid_text: "تحقق من الاسم والعنوان (حتى 120 حرفاً) والوصف (حتى 500).",
      invalid_url: "رابط الوجهة يجب أن يبدأ بـ https://",
      invalid_image: "رابط الصورة يجب أن يبدأ بـ https://",
      invalid_dates: "تواريخ غير صحيحة: يجب أن تكون النهاية بعد البداية.",
      invalid_placement: "المكان غير صالح.",
      reason_required: "اكتب سبب الرفض.",
      invalid_status: "حالة غير صالحة.",
      not_found: "لم يُعثر على العنصر.",
      db_error: "حدث خطأ أثناء الحفظ. حاول مجدداً.",
    } satisfies Record<AdErrorCode, string>,
  },
  en: {
    back: "Admin home",
    title: "Advertisements",
    placements: "Ad placements",
    on: "Enabled",
    off: "Disabled",
    enable: "Enable",
    disable: "Disable",
    newAd: "New advertisement",
    editAd: "Edit advertisement",
    business: "Business name",
    adTitle: "Title",
    description: "Description (up to 500 characters)",
    imageUrl: "Image URL (https, optional)",
    targetUrl: "Destination URL (https)",
    placement: "Placement",
    startDate: "Start date",
    endDate: "End date",
    saveDraft: "Save as draft",
    publish: "Save and publish",
    save: "Save changes",
    cancelEdit: "Cancel editing",
    saved: "Saved.",
    approve: "Publish",
    pause: "Pause",
    reject: "Reject",
    toDraft: "Draft",
    reasonPlaceholder: "Rejection reason",
    edit: "Edit",
    all: "All statuses",
    noAds: "No advertisements yet.",
    loadError: "Could not load the data.",
    expiredNote: "Ended",
    statuses: { draft: "Draft", pending: "Pending", approved: "Published", rejected: "Rejected", paused: "Paused", expired: "Expired" },
    errors: {
      forbidden: "You are not allowed to do this.",
      invalid_text: "Check the name and title (max 120) and description (max 500).",
      invalid_url: "The destination URL must start with https://",
      invalid_image: "The image URL must start with https://",
      invalid_dates: "Invalid dates: the end must be after the start.",
      invalid_placement: "Invalid placement.",
      reason_required: "Enter a rejection reason.",
      invalid_status: "Invalid status.",
      not_found: "Item not found.",
      db_error: "Something went wrong while saving. Try again.",
    } satisfies Record<AdErrorCode, string>,
  },
} as const;

type Messages = (typeof text)[keyof typeof text];
type Lang = "ar" | "en";

const inputClass = "mt-1.5 w-full rounded-xl border border-[#d9d4c8] bg-white px-3 py-2.5 text-sm text-[#163b31] outline-none focus:border-[#a98750] focus:ring-4 focus:ring-[#c7a66a]/15";
const smallButton = "rounded-lg border border-[#d4c7a8] px-3 py-1.5 text-xs font-semibold text-[#725b31] transition hover:bg-[#f7f2e8] disabled:opacity-50";
const idle: AdActionState = { status: "idle" };

const statusColor: Record<AdStatus, string> = {
  draft: "bg-[#ece9e0] text-[#5d5a4e]",
  pending: "bg-[#f3e9c9] text-[#7a5f1d]",
  approved: "bg-[#d8ebdf] text-[#1d5a3d]",
  rejected: "bg-[#f1d9d4] text-[#8a3f31]",
  paused: "bg-[#e3e0ee] text-[#4b4577]",
  expired: "bg-[#e6e6e6] text-[#666]",
};

function Result({ state, t }: { state: AdActionState; t: Messages }) {
  if (state.status === "error" && state.code) {
    return <p role="alert" className="mt-2 text-xs text-[#8a3f31]">{t.errors[state.code]}</p>;
  }
  if (state.status === "saved") return <p role="status" className="mt-2 text-xs text-[#1d5a3d]">{t.saved}</p>;
  return null;
}

function PlacementRow({ placement, language, t }: { placement: AdPlacement; language: Lang; t: Messages }) {
  const [state, action, pending] = useActionState(togglePlacementAction, idle);
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e6e1d6] bg-white px-4 py-3">
      <div>
        <p className="text-sm font-semibold">{language === "ar" ? placement.name_ar : placement.name_en}</p>
        <p className="text-[11px] text-[#8a8f87]" dir="ltr">{placement.placement}</p>
      </div>
      <form action={action} className="flex items-center gap-3">
        <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${placement.is_enabled ? "bg-[#d8ebdf] text-[#1d5a3d]" : "bg-[#ece9e0] text-[#5d5a4e]"}`}>
          {placement.is_enabled ? t.on : t.off}
        </span>
        <input type="hidden" name="placement" value={placement.placement} />
        <input type="hidden" name="enabled" value={String(!placement.is_enabled)} />
        <button type="submit" disabled={pending} className={smallButton}>{placement.is_enabled ? t.disable : t.enable}</button>
      </form>
      <div className="w-full"><Result state={state} t={t} /></div>
    </li>
  );
}

function AdForm({ ad, placements, language, t, onCancel }: { ad: Advertisement | null; placements: AdPlacement[]; language: Lang; t: Messages; onCancel: () => void }) {
  const [state, action, pending] = useActionState(saveAdAction, idle);
  return (
    <form action={action} className="rounded-2xl border border-[#e6e1d6] bg-white p-5 sm:p-6">
      <h2 className="text-lg font-semibold">{ad ? t.editAd : t.newAd}</h2>
      {ad && <input type="hidden" name="id" value={ad.id} />}
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium">{t.business}
          <input name="business_name" required maxLength={120} defaultValue={ad?.business_name ?? ""} className={inputClass} />
        </label>
        <label className="text-sm font-medium">{t.adTitle}
          <input name="title" required maxLength={120} defaultValue={ad?.title ?? ""} className={inputClass} />
        </label>
        <label className="text-sm font-medium sm:col-span-2">{t.description}
          <textarea name="description" rows={3} maxLength={500} defaultValue={ad?.description ?? ""} className={inputClass} />
        </label>
        <label className="text-sm font-medium">{t.imageUrl}
          <input name="image_url" type="url" dir="ltr" placeholder="https://" defaultValue={ad?.image_path ?? ""} className={inputClass} />
        </label>
        <label className="text-sm font-medium">{t.targetUrl}
          <input name="target_url" type="url" required dir="ltr" placeholder="https://" defaultValue={ad?.target_url ?? ""} className={inputClass} />
        </label>
        <label className="text-sm font-medium">{t.placement}
          <select name="placement" required defaultValue={ad?.placement ?? placements[0]?.placement} className={inputClass}>
            {placements.map((p) => <option key={p.placement} value={p.placement}>{language === "ar" ? p.name_ar : p.name_en}</option>)}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm font-medium">{t.startDate}
            <input name="start_date" type="date" required defaultValue={ad?.start_at.slice(0, 10) ?? ""} className={inputClass} />
          </label>
          <label className="text-sm font-medium">{t.endDate}
            <input name="end_date" type="date" required defaultValue={ad?.end_at.slice(0, 10) ?? ""} className={inputClass} />
          </label>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        {ad ? (
          <>
            <button type="submit" disabled={pending} className="rounded-xl bg-[#103b30] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{t.save}</button>
            <button type="button" onClick={onCancel} className={smallButton}>{t.cancelEdit}</button>
          </>
        ) : (
          <>
            <button type="submit" name="status" value="draft" disabled={pending} className="rounded-xl border border-[#103b30] px-5 py-2.5 text-sm font-semibold text-[#103b30] disabled:opacity-60">{t.saveDraft}</button>
            <button type="submit" name="status" value="approved" disabled={pending} className="rounded-xl bg-[#103b30] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{t.publish}</button>
          </>
        )}
      </div>
      <Result state={state} t={t} />
    </form>
  );
}

function AdRow({ ad, placementName, language, t, onEdit }: { ad: Advertisement; placementName: string; language: Lang; t: Messages; onEdit: () => void }) {
  const [state, action, pending] = useActionState(setAdStatusAction, idle);
  const locale = language === "ar" ? "ar-EG" : "en-US";
  const ended = new Date(ad.end_at).getTime() < Date.now();
  return (
    <li className="rounded-2xl border border-[#e6e1d6] bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-semibold">{ad.title}</h3>
            <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusColor[ad.status]}`}>{t.statuses[ad.status]}</span>
            {ended && <span className="text-[11px] text-[#8a8f87]">{t.expiredNote}</span>}
          </div>
          <p className="mt-1 text-xs text-[#68776e]">{ad.business_name} · {placementName}</p>
          <p className="mt-1 text-xs text-[#8a8f87]">
            {new Date(ad.start_at).toLocaleDateString(locale, { timeZone: "UTC" })} → {new Date(ad.end_at).toLocaleDateString(locale, { timeZone: "UTC" })}
          </p>
          <a href={ad.target_url} target="_blank" rel="noreferrer noopener" dir="ltr" className="mt-1 block max-w-md truncate text-xs text-[#9c7b43] underline underline-offset-2">{ad.target_url}</a>
          {ad.status === "rejected" && ad.rejection_reason && <p className="mt-1 text-xs text-[#8a3f31]">{ad.rejection_reason}</p>}
        </div>
        {ad.image_path && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={ad.image_path} alt="" referrerPolicy="no-referrer" className="h-16 w-24 rounded-lg border border-[#e6e1d6] object-cover" />
        )}
      </div>

      <form action={action} className="mt-4 flex flex-wrap items-center gap-2">
        <input type="hidden" name="id" value={ad.id} />
        <button type="button" onClick={onEdit} className={smallButton}>{t.edit}</button>
        {ad.status !== "approved" && <button type="submit" name="status" value="approved" disabled={pending} className={smallButton}>{t.approve}</button>}
        {ad.status === "approved" && <button type="submit" name="status" value="paused" disabled={pending} className={smallButton}>{t.pause}</button>}
        {ad.status !== "draft" && <button type="submit" name="status" value="draft" disabled={pending} className={smallButton}>{t.toDraft}</button>}
        <input name="reason" maxLength={500} placeholder={t.reasonPlaceholder} className="min-w-40 flex-1 rounded-lg border border-[#d9d4c8] px-3 py-1.5 text-xs" />
        {ad.status !== "rejected" && <button type="submit" name="status" value="rejected" disabled={pending} className={smallButton}>{t.reject}</button>}
      </form>
      <Result state={state} t={t} />
    </li>
  );
}

export function AdsManager({ placements, ads, loadError }: { placements: AdPlacement[]; ads: Advertisement[]; loadError: boolean }) {
  const { language, direction } = useAdminMessages();
  const t = text[language];
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | AdStatus>("all");

  const editing = ads.find((ad) => ad.id === editingId) ?? null;
  const visible = filter === "all" ? ads : ads.filter((ad) => ad.status === filter);
  const placementNames = new Map(placements.map((p) => [p.placement, language === "ar" ? p.name_ar : p.name_en]));

  return (
    <main dir={direction} className="min-h-screen bg-[#f7f5ef] px-5 py-10 text-[#163b31] sm:py-14">
      <div className="mx-auto max-w-4xl space-y-10">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-semibold text-[#103b30]">{t.title}</h1>
          <Link href="/admin" className="text-sm font-medium text-[#718078] underline-offset-4 hover:text-[#9c7b43] hover:underline">{t.back}</Link>
        </header>

        {loadError && <p role="alert" className="rounded-xl border border-[#ead8d2] bg-white px-4 py-3 text-sm text-[#8a3f31]">{t.loadError}</p>}

        <section aria-labelledby="placements-title">
          <h2 id="placements-title" className="mb-3 text-lg font-semibold">{t.placements}</h2>
          <ul className="grid gap-3">
            {placements.map((p) => <PlacementRow key={p.placement} placement={p} language={language} t={t} />)}
          </ul>
        </section>

        <AdForm key={editing?.id ?? "new"} ad={editing} placements={placements} language={language} t={t} onCancel={() => setEditingId(null)} />

        <section aria-labelledby="ads-title">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 id="ads-title" className="text-lg font-semibold">{t.title}</h2>
            <select value={filter} onChange={(event) => setFilter(event.target.value as "all" | AdStatus)} aria-label={t.all} className="rounded-lg border border-[#d9d4c8] bg-white px-3 py-1.5 text-xs">
              <option value="all">{t.all}</option>
              {(Object.keys(t.statuses) as AdStatus[]).map((s) => <option key={s} value={s}>{t.statuses[s]}</option>)}
            </select>
          </div>
          {visible.length === 0 ? (
            <p role="status" className="rounded-xl border border-dashed border-[#d8d3c5] px-5 py-10 text-center text-sm text-[#68776e]">{t.noAds}</p>
          ) : (
            <ul className="grid gap-3">
              {visible.map((ad) => (
                <AdRow key={ad.id} ad={ad} placementName={placementNames.get(ad.placement) ?? ad.placement} language={language} t={t}
                  onEdit={() => { setEditingId(ad.id); window.scrollTo({ top: 0, behavior: "smooth" }); }} />
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}