import { createClient } from "@/lib/supabase/server";
import type { Chapter, Manga } from "@/types/db";

export const PAGE_SIZE = 12;

export type BrowseParams = {
  q?: string; genre?: string; status?: string; type?: string;
  sort: "updated" | "added" | "title"; page: number;
};

export async function browseManga(p: BrowseParams): Promise<{ items: Manga[]; total: number }> {
  const supabase = await createClient();
  let query = supabase.from("manga").select("*", { count: "exact" });
  if (p.q) query = query.ilike("title", `%${p.q.replace(/[%_,]/g, " ")}%`);
  if (p.genre) query = query.filter("genres", "cs", JSON.stringify([p.genre]));
  if (p.status) query = query.eq("status", p.status);
  if (p.type) query = query.eq("type", p.type);
  if (p.sort === "title") query = query.order("title", { ascending: true });
  else query = query.order(p.sort === "added" ? "created_at" : "updated_at", { ascending: false });
  const from = (p.page - 1) * PAGE_SIZE;
  const { data, count, error } = await query.range(from, from + PAGE_SIZE - 1);
  if (error) throw new Error(error.message);
  return { items: (data ?? []) as Manga[], total: count ?? 0 };
}

export async function recentManga(by: "created_at" | "updated_at", limit = 10): Promise<Manga[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("manga").select("*").order(by, { ascending: false }).limit(limit);
  if (error) throw new Error(error.message);
  return (data ?? []) as Manga[];
}

export async function getManga(id: string): Promise<Manga | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("manga").select("*").eq("id", id).maybeSingle();
  return (data as Manga | null) ?? null;
}

export async function getChapters(mangaId: string, ascending: boolean): Promise<Chapter[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("chapters").select("id,manga_id,chapter_number,title,published_at")
    .eq("manga_id", mangaId).order("chapter_number", { ascending });
  if (error) throw new Error(error.message);
  return (data ?? []) as Chapter[];
}
