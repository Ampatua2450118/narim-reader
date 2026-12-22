"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

// Marks every chapter of every library manga as read.
export async function markAllUpdatesRead(): Promise<void> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const lib = await supabase.from("library").select("manga_id").eq("user_id", user.id);
  const ids = ((lib.data ?? []) as { manga_id: string }[]).map((r) => r.manga_id);
  if (ids.length === 0) return;
  const chs = await supabase.from("chapters").select("id, manga_id").in("manga_id", ids).limit(1000);
  const rows = ((chs.data ?? []) as { id: string; manga_id: string }[]).map((c) => ({
    user_id: user.id, manga_id: c.manga_id, chapter_id: c.id, completed: true,
  }));
  if (rows.length > 0) await supabase.from("reading_progress").upsert(rows, { onConflict: "user_id,manga_id,chapter_id" });
  revalidatePath("/updates");
}
