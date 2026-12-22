import { z } from "zod";
import { sourceChapterSchema, sourceMangaSchema, sourcePageSchema, type MangaSource } from "./types";

/**
 * User-configured provider. Set JSON_SOURCE_URL to a server you own or are
 * licensed to use, exposing the endpoints documented in SOURCES.md.
 * Disabled (and never contacted) when the variable is unset.
 */
export function createJsonFeedSource(): MangaSource {
  const base = process.env.JSON_SOURCE_URL?.replace(/\/+$/, "");
  const enc = encodeURIComponent;

  async function get<T>(path: string, schema: z.ZodType<T, z.ZodTypeDef, unknown>): Promise<T> {
    if (!base) throw new Error("JSON source is not configured");
    const res = await fetch(`${base}${path}`, {
      signal: AbortSignal.timeout(8000), headers: { accept: "application/json" }, cache: "no-store",
    });
    if (!res.ok) throw new Error(`Source responded with ${res.status}`);
    return schema.parse(await res.json());
  }
  const list = z.array(sourceMangaSchema);

  return {
    id: "json-feed",
    name: "Custom JSON Source",
    language: "en",
    isEnabled: () => Boolean(base),
    search: (q, page) => get(`/manga?q=${enc(q)}&page=${page}`, list),
    browse: (page) => get(`/manga?page=${page}`, list),
    getMangaDetails: (id) => get(`/manga/${enc(id)}`, sourceMangaSchema),
    getChapters: (id) => get(`/manga/${enc(id)}/chapters`, z.array(sourceChapterSchema)),
    getChapterPages: (id, ch) => get(`/manga/${enc(id)}/chapters/${enc(ch)}/pages`, z.array(sourcePageSchema)),
    getLatestUpdates: (page) => get(`/latest?page=${page}`, list),
  };
}
