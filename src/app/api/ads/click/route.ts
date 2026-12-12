import "server-only";

import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const id = url.searchParams.get("id") ?? "";
  const home = new URL("/", url);
  if (!/^[0-9a-f-]{36}$/i.test(id)) return Response.redirect(home, 302);

  try {
    const supabase = createSupabaseAdminClient();
    const now = new Date().toISOString();
    const { data: ad } = await supabase
      .from("advertisements").select("id, placement, target_url")
      .eq("id", id).eq("status", "approved").lte("start_at", now).gte("end_at", now).maybeSingle();

    if (!ad || !/^https:\/\//i.test(ad.target_url)) return Response.redirect(home, 302);

    await supabase.from("ad_events").insert({ advertisement_id: ad.id, event_type: "click", placement: ad.placement });
    return Response.redirect(ad.target_url, 302);
  } catch {
    return Response.redirect(home, 302);
  }
}