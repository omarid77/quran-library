import { connection } from "next/server";
import { AdsManager } from "@/components/admin/ads-manager";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { AdPlacement, Advertisement } from "@/lib/ads";

export default async function AdminAdsPage() {
  await connection();
  const supabase = await createSupabaseServerClient();
  const [placementsResult, adsResult] = await Promise.all([
    supabase.from("ad_placements").select("placement, name_ar, name_en, is_enabled").order("placement"),
    supabase.from("advertisements").select("*").order("created_at", { ascending: false }).limit(200),
  ]);

  return (
    <AdsManager
      placements={(placementsResult.data ?? []) as AdPlacement[]}
      ads={(adsResult.data ?? []) as Advertisement[]}
      loadError={Boolean(placementsResult.error || adsResult.error)}
    />
  );
}