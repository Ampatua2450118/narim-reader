import { createAdminClient } from "@/lib/supabase/admin";
import type { MangaSource, SourceManga } from "./types";

export type SyncResult = { sourceId: string; manga: number; newChapters: number; errors: string[] };
const msg = (e: unknown) => (e instanceof Error ? e.message : "Unknown error");

const toRow = (sourceId: string, m: SourceManga) => ({
  source_id: sourceId, source_manga_id: m.sourceMangaId, title: m.title,
  alternative_titles: m.alternativeTitles, description: m.description ?? null,
  cover_url: m.coverUrl ?? null, author: m.author ?? null, artist: m.artist ?? null,
  status: m.status, type: m.type, genres: m.genres,
  content_rating: m.contentRating ?? "safe", release_year: m.releaseYear ?? null,
});

// Pulls the source's latest updates and stores only what is new. Safe to re-run.
export async function syncSource(source: MangaSource, mangaLimit = 10, chapterLimit = 20): Promise<SyncResult> {
  const result: SyncResult = { sourceId: source.id, manga: 0, newChapters: 0, errors: [] };
  const admin = createAdminClient();
  let latest: SourceManga[];
  try {
    latest = await source.getLatestUpdates(1);
  } catch (e) {
    result.errors.push(msg(e));
    return result;
  }
  for (const m of latest.slice(0, mangaLimit)) {
    try {
      const found = await admin.from("manga").select("id")
        .eq("source_id", source.id).eq("source_manga_id", m.sourceMangaId).maybeSingle();
      let mangaId = (found.data as { id: string } | null)?.id;
      if (!mangaId) {
        const ins = await admin.from("manga").insert(toRow(source.id, m)).select("id").single();
        if (ins.error) throw new Error(ins.error.message);
        mangaId = (ins.data as { id: string }).id;
      }
      result.manga++;

      const chapters = await source.getChapters(m.sourceMangaId);
      const existing = await admin.from("chapters").select("source_chapter_id").eq("manga_id", mangaId);
      const have = new Set(((existing.data ?? []) as { source_chapter_id: string }[]).map((c) => c.source_chapter_id));
      const fresh = chapters.filter((c) => !have.has(c.sourceChapterId)).slice(0, chapterLimit);
      if (fresh.length === 0) continue;

      const inserted = await admin.from("chapters").insert(fresh.map((c) => ({
        manga_id: mangaId, source_chapter_id: c.sourceChapterId, chapter_number: c.chapterNumber,
        title: c.title ?? null, language: c.language, published_at: c.publishedAt ?? new Date().toISOString(),
      }))).select("id, source_chapter_id");
      if (inserted.error) throw new Error(inserted.error.message);

      for (const ch of (inserted.data ?? []) as { id: string; source_chapter_id: string }[]) {
        try {
          const pages = await source.getChapterPages(m.sourceMangaId, ch.source_chapter_id);
          if (pages.length > 0) {
            await admin.from("chapter_pages").insert(
              pages.map((p) => ({ chapter_id: ch.id, page_number: p.pageNumber, image_url: p.imageUrl })));
          }
        } catch (e) {
          result.errors.push(`${m.title} ch ${ch.source_chapter_id}: ${msg(e)}`);
        }
      }
      result.newChapters += fresh.length;
      await admin.from("manga").update({ updated_at: new Date().toISOString() }).eq("id", mangaId);
    } catch (e) {
      result.errors.push(`${m.title}: ${msg(e)}`);
    }
  }
  return result;
}
