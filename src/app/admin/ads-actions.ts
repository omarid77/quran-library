"use server";

import { revalidatePath } from "next/cache";
import { getAdminAccess } from "@/lib/supabase/admin-auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { AdActionState, AdErrorCode, AdStatus } from "@/lib/ads";

const MANUAL_STATUSES: AdStatus[] = ["draft", "approved", "rejected", "paused"];

const fail = (code: AdErrorCode): AdActionState => ({ status: "error", code });

function field(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function isHttps(value: string) {
  try {
    return value.length <= 2000 && new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function parseDay(value: string, endOfDay: boolean) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T${endOfDay ? "23:59:59" : "00:00:00"}Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

async function requireAdmin() {
  const { user, isAdmin } = await getAdminAccess();
  if (!user || !isAdmin) return null;
  return { user, supabase: await createSupabaseServerClient() };
}

export async function saveAdAction(_previous: AdActionState, formData: FormData): Promise<AdActionState> {
  const session = await requireAdmin();
  if (!session) return fail("forbidden");
  const { user, supabase } = session;

  const id = field(formData, "id");
  const placement = field(formData, "placement");
  const businessName = field(formData, "business_name");
  const title = field(formData, "title");
  const description = field(formData, "description");
  const imageUrl = field(formData, "image_url");
  const targetUrl = field(formData, "target_url");

  if (!businessName || !title || businessName.length > 120 || title.length > 120 || description.length > 500) {
    return fail("invalid_text");
  }
  if (!isHttps(targetUrl)) return fail("invalid_url");
  if (imageUrl && !isHttps(imageUrl)) return fail("invalid_image");
  if (!placement) return fail("invalid_placement");

  const startAt = parseDay(field(formData, "start_date"), false);
  const endAt = parseDay(field(formData, "end_date"), true);
  if (!startAt || !endAt || endAt <= startAt) return fail("invalid_dates");

  const values = {
    placement,
    business_name: businessName,
    title,
    description: description || null,
    image_path: imageUrl || null,
    target_url: targetUrl,
    start_at: startAt.toISOString(),
    end_at: endAt.toISOString(),
  };

  if (id) {
    const { data, error } = await supabase.from("advertisements").update(values).eq("id", id).select("id").maybeSingle();
    if (error) return fail(error.code === "23503" ? "invalid_placement" : "db_error");
    if (!data) return fail("not_found");
  } else {
    const status: AdStatus = field(formData, "status") === "approved" ? "approved" : "draft";
    const { data, error } = await supabase
      .from("advertisements")
      .insert({ ...values, status, created_by: user.id, reviewed_by: status === "approved" ? user.id : null })
      .select("id")
      .single();
    if (error || !data) return fail(error?.code === "23503" ? "invalid_placement" : "db_error");

    const { error: logError } = await supabase.from("ad_review_log").insert({
      advertisement_id: data.id,
      reviewed_by: user.id,
      previous_status: null,
      new_status: status,
      notes: "created",
    });
    if (logError) return fail("db_error");
  }

  revalidatePath("/admin/ads");
  return { status: "saved" };
}

export async function setAdStatusAction(_previous: AdActionState, formData: FormData): Promise<AdActionState> {
  const session = await requireAdmin();
  if (!session) return fail("forbidden");
  const { user, supabase } = session;

  const id = field(formData, "id");
  const status = field(formData, "status") as AdStatus;
  const reason = field(formData, "reason").slice(0, 500);

  if (!id || !MANUAL_STATUSES.includes(status)) return fail("invalid_status");
  if (status === "rejected" && !reason) return fail("reason_required");

  const { data: current, error: readError } = await supabase
    .from("advertisements").select("status").eq("id", id).maybeSingle();
  if (readError) return fail("db_error");
  if (!current) return fail("not_found");
  if (current.status === status) return { status: "saved" };

  const { error } = await supabase
    .from("advertisements")
    .update({ status, rejection_reason: status === "rejected" ? reason : null, reviewed_by: user.id })
    .eq("id", id);
  if (error) return fail("db_error");

  const { error: logError } = await supabase.from("ad_review_log").insert({
    advertisement_id: id,
    reviewed_by: user.id,
    previous_status: current.status,
    new_status: status,
    rejection_reason: status === "rejected" ? reason : null,
  });
  if (logError) return fail("db_error");

  revalidatePath("/admin/ads");
  return { status: "saved" };
}

export async function togglePlacementAction(_previous: AdActionState, formData: FormData): Promise<AdActionState> {
  const session = await requireAdmin();
  if (!session) return fail("forbidden");

  const placement = field(formData, "placement");
  const enabled = field(formData, "enabled") === "true";
  if (!placement) return fail("invalid_placement");

  const { data, error } = await session.supabase
    .from("ad_placements").update({ is_enabled: enabled }).eq("placement", placement).select("placement").maybeSingle();
  if (error) return fail("db_error");
  if (!data) return fail("not_found");

  revalidatePath("/admin/ads");
  return { status: "saved" };
}