export interface TrackItem {
  id: string;
  text: string;
}

export interface TrackModule {
  id: string;
  code: string;
  label: string;
  sub: string;
  priority: "daily" | "parallel" | "quiet" | "continuous";
  items: TrackItem[];
  hasRating?: boolean;
  ratingLabel?: string;
  ratingTarget?: string;
}

export interface TrackerState {
  checked: Record<string, boolean>;
  cfRating: number;
}

export const PRIORITY_LABEL: Record<TrackModule["priority"], string> = {
  daily: "DAILY — NON-NEGOTIABLE",
  parallel: "PARALLEL — SAME WINDOW AS DSA",
  quiet: "QUIET — 5-7 HRS/WEEK",
  continuous: "CONTINUOUS — SMALL EDITS",
};
