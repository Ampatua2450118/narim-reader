import { describe, expect, it } from "vitest";
import { progressSchema, readerSettingsSchema } from "./schema";

const uuid = "123e4567-e89b-42d3-a456-426614174000";

describe("readerSettingsSchema", () => {
  it("falls back to defaults for missing or invalid values", () => {
    const s = readerSettingsSchema.parse({ mode: "bogus", background: "red" });
    expect(s).toEqual({ mode: "vertical", direction: "ltr", scaling: "fit_width", background: "#000000", showPageNumber: true });
  });
  it("keeps valid values", () => {
    expect(readerSettingsSchema.parse({ mode: "double", direction: "rtl" }).mode).toBe("double");
  });
});

describe("progressSchema", () => {
  it("rejects page 0 and non-uuid ids", () => {
    expect(progressSchema.safeParse({ mangaId: uuid, chapterId: uuid, page: 0, completed: false }).success).toBe(false);
    expect(progressSchema.safeParse({ mangaId: "x", chapterId: uuid, page: 1, completed: false }).success).toBe(false);
    expect(progressSchema.safeParse({ mangaId: uuid, chapterId: uuid, page: 3, completed: true }).success).toBe(true);
  });
});
