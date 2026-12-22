import { describe, expect, it } from "vitest";
import { sourceMangaSchema, sourcePageSchema } from "./types";

describe("source schemas", () => {
  it("applies defaults and falls back on unknown status", () => {
    const m = sourceMangaSchema.parse({ sourceMangaId: "1", title: "T", status: "weird" });
    expect(m.status).toBe("ongoing");
    expect(m.genres).toEqual([]);
  });
  it("rejects non-https image URLs", () => {
    expect(sourcePageSchema.safeParse({ pageNumber: 1, imageUrl: "http://x.test/a.jpg" }).success).toBe(false);
    expect(sourcePageSchema.safeParse({ pageNumber: 1, imageUrl: "https://x.test/a.jpg" }).success).toBe(true);
  });
  it("rejects a cover that is not https", () => {
    expect(sourceMangaSchema.safeParse({ sourceMangaId: "1", title: "T", coverUrl: "javascript:alert(1)" }).success).toBe(false);
  });
});
