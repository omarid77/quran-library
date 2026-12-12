import "server-only";

import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const PLACEMENTS = new Set(["home_hero", "home_featured", "reciter_page", "footer", "surah_page"]);
const noStore = { "Cache-Control": "no-store" };

export async function GET(request: Request) {
  const placement = new URL(request.url).searchParams.get("placement") ?? "";
  if (!PLACEMENTS.has(placement)) {
    return Response.json({ error: "Invalid placement" }, { status: 400, headers: noStore });
  }

  try {
    const supabase = createSupabaseAdminClient();

    const { data: slot, error: slotError } = await supabase
      .from("ad_placements").select("is_enabled").eq("placement", placement).maybeSingle();
    if (slotError) throw slotError;
    if (!slot?.is_enabled) return Response.json({ ad: null }, { headers: noStore });

    const now = new Date().toISOString();
    const { data: ads, error } = await supabase
      .from("advertisements")
      .select("id, title, description, image_path, business_name")
      .eq("placement", placement)
      .eq("status", "approved")
      .lte("start_at", now)
      .gte("end_at", now)
      .limit(20);
    if (error) throw error;

    const ad = ads && ads.length > 0 ? ads[Math.floor(Math.random() * ads.length)] : null;
    return Response.json({ ad }, { headers: noStore });
  } catch (error) {
    console.error("Ads request failed", error);
    return Response.json({ ad: null }, { headers: noStore });
  }
}

export async function POST(request: Request) {
  // Records a "view" event. The id must belong to a currently active ad.
  try {
    const body = (await request.json()) as { id?: unknown };
    const id = typeof body.id === "string" ? body.id : "";
    if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response(null, { status: 400 });

    const supabase = createSupabaseAdminClient();
    const now = new Date().toISOString();
    const { data: ad } = await supabase
      .from("advertisements").select("id, placement")
      .eq("id", id).eq("status", "approved").lte("start_at", now).gte("end_at", now).maybeSingle();
    if (!ad) return new Response(null, { status: 404 });

    await supabase.from("ad_events").insert({ advertisement_id: ad.id, event_type: "view", placement: ad.placement });
    return new Response(null, { status: 204 });
  } catch {
    return new Response(null, { status: 204 });
  }
}