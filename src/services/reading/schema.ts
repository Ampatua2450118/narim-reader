import { z } from "zod";

export const READER_MODES = ["vertical", "single", "double", "webtoon"] as const;
export const DIRECTIONS = ["ltr", "rtl"] as const;
export const SCALINGS = ["fit_width", "fit_height", "original", "auto"] as const;

export const readerSettingsSchema = z.object({
  mode: z.enum(READER_MODES).catch("vertical"),
  direction: z.enum(DIRECTIONS).catch("ltr"),
  scaling: z.enum(SCALINGS).catch("fit_width"),
  background: z.string().regex(/^#[0-9a-fA-F]{6}$/).catch("#000000"),
  showPageNumber: z.boolean().catch(true),
});
export type ReaderSettings = z.infer<typeof readerSettingsSchema>;

export const progressSchema = z.object({
  mangaId: z.string().uuid(),
  chapterId: z.string().uuid(),
  page: z.number().int().min(1).max(5000),
  completed: z.boolean(),
});
export type ProgressInput = z.infer<typeof progressSchema>;
