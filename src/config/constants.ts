export const GENRES = ["Action","Adventure","Comedy","Fantasy","Mystery","Sci-Fi","Slice of Life","Supernatural"] as const;
export const STATUSES = ["ongoing","completed","hiatus","cancelled"] as const;
export const TYPES = ["manga","manhwa","manhua","webtoon"] as const;
export const SORTS = ["updated","added","title"] as const;
export const LIBRARY_CATEGORIES = [
  { value: "reading", label: "Reading" },
  { value: "plan_to_read", label: "Plan to Read" },
  { value: "completed", label: "Completed" },
  { value: "on_hold", label: "On Hold" },
  { value: "dropped", label: "Dropped" },
] as const;
