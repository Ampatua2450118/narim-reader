"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { progressSchema, readerSettingsSchema, type ProgressInput, type ReaderSettings } from "./schema";

async function requireUser() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, user };
}

// Called (debounced) from the reader: saves page position, completion, and history.
export async function saveProgress(input: ProgressInput): Promise<void> {
  const parsed = progressSchema.safeParse(input);
  if (!parsed.success) return;
  const { mangaId, chapterId, page, completed } = parsed.data;
  const { supabase, user } = await requireUser();
  const now = new Date().toISOString();
  // Never flip an already-completed chapter back to unread just by re-opening it.
  const { data: existing } = await supabase.from("reading_progress").select("completed")
    .eq("user_id", user.id).eq("chapter_id", chapterId).maybeSingle();
  const done = completed || Boolean((existing as { completed: boolean } | null)?.completed);
  await supabase.from("reading_progress").upsert(
    { user_id: user.id, manga_id: mangaId, chapter_id: chapterId, last_page: page, completed: done, last_read_at: now },
    { onConflict: "user_id,manga_id,chapter_id" },
  );
  await supabase.from("reading_history").upsert(
    { user_id: user.id, manga_id: mangaId, chapter_id: chapterId, page_number: page, read_at: now },
    { onConflict: "user_id,chapter_id" },
  );
}

export async function saveReaderSettings(input: ReaderSettings): Promise<void> {
  const s = readerSettingsSchema.parse(input);
  const { supabase, user } = await requireUser();
  const { data } = await supabase.from("user_settings").select("settings").eq("user_id", user.id).maybeSingle();
  const prev = ((data as { settings: Record<string, unknown> } | null)?.settings) ?? {};
  await supabase.from("user_settings").update({
    reader_mode: s.mode, reading_direction: s.direction, page_scaling: s.scaling,
    settings: { ...prev, background: s.background, showPageNumber: s.showPageNumber },
  }).eq("user_id", user.id);
}

const markSchema = z.object({ mangaId: z.string().uuid(), chapterId: z.string().uuid(), read: z.enum(["0", "1"]) });

export async function markChapter(fd: FormData): Promise<void> {
  const parsed = markSchema.safeParse({ mangaId: fd.get("mangaId"), chapterId: fd.get("chapterId"), read: fd.get("read") });
  if (!parsed.success) return;
  const { mangaId, chapterId, read } = parsed.data;
  const { supabase, user } = await requireUser();
  if (read === "1") {
    // Only the supplied columns change on conflict, so last_page is kept.
    await supabase.from("reading_progress").upsert(
      { user_id: user.id, manga_id: mangaId, chapter_id: chapterId, completed: true },
      { onConflict: "user_id,manga_id,chapter_id" },
    );
  } else {
    await supabase.from("reading_progress").update({ completed: false })
      .eq("user_id", user.id).eq("chapter_id", chapterId);
  }
  revalidatePath(`/manga/${mangaId}`);
}

export async function clearHistoryItem(fd: FormData): Promise<void> {
  const id = z.string().uuid().safeParse(fd.get("id"));
  if (!id.success) return;
  const { supabase, user } = await requireUser();
  await supabase.from("reading_history").delete().eq("user_id", user.id).eq("id", id.data);
  revalidatePath("/history");
}

export async function clearHistory(): Promise<void> {
  const { supabase, user } = await requireUser();
  await supabase.from("reading_history").delete().eq("user_id", user.id);
  revalidatePath("/history");
}
