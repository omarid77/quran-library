export type AdStatus = "draft" | "pending" | "approved" | "rejected" | "paused" | "expired";

export type AdPlacement = {
  placement: string;
  name_ar: string;
  name_en: string;
  is_enabled: boolean;
};

export type Advertisement = {
  id: string;
  placement: string;
  business_name: string;
  title: string;
  description: string | null;
  image_path: string | null;
  target_url: string;
  status: AdStatus;
  start_at: string;
  end_at: string;
  rejection_reason: string | null;
  created_at: string;
};

export type AdErrorCode =
  | "forbidden" | "invalid_text" | "invalid_url" | "invalid_image"
  | "invalid_dates" | "invalid_placement" | "reason_required"
  | "invalid_status" | "not_found" | "db_error";

export type AdActionState = { status: "idle" | "saved" | "error"; code?: AdErrorCode };