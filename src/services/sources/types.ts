import { z } from "zod";
import { STATUSES, TYPES } from "@/config/constants";

// Only https image URLs are accepted from any source.
const httpsUrl = z.string().url().refine((u) => u.startsWith("https://"), "https only");

export const sourceMangaSchema = z.object({
  sourceMangaId: z.string().min(1).max(200),
  title: z.string().min(1).max(300),
  alternativeTitles: z.array(z.string()).default([]),
  description: z.string().optional(),
  coverUrl: httpsUrl.optional(),
  author: z.string().optional(),
  artist: z.string().optional(),
  status: z.enum(STATUSES).catch("ongoing"),
  type: z.enum(TYPES).catch("manga"),
  genres: z.array(z.string()).default([]),
  contentRating: z.string().optional(),
  releaseYear: z.number().int().optional(),
});
export const sourceChapterSchema = z.object({
  sourceChapterId: z.string().min(1).max(200),
  chapterNumber: z.number(),
  title: z.string().optional(),
  language: z.string().default("en"),
  publishedAt: z.string().optional(),
});
export const sourcePageSchema = z.object({ pageNumber: z.number().int().min(1), imageUrl: httpsUrl });

export type SourceManga = z.infer<typeof sourceMangaSchema>;
export type SourceChapter = z.infer<typeof sourceChapterSchema>;
export type SourcePage = z.infer<typeof sourcePageSchema>;

export interface MangaSource {
  readonly id: string;
  readonly name: string;
  readonly language: string;
  isEnabled(): boolean;
  search(query: string, page: number): Promise<SourceManga[]>;
  browse(page: number): Promise<SourceManga[]>;
  getMangaDetails(sourceMangaId: string): Promise<SourceManga>;
  getChapters(sourceMangaId: string): Promise<SourceChapter[]>;
  getChapterPages(sourceMangaId: string, sourceChapterId: string): Promise<SourcePage[]>;
  getLatestUpdates(page: number): Promise<SourceManga[]>;
}
