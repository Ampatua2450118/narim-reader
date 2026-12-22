"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const saveSchema = z.object({
  mangaId: z.string().uuid(),
  category: z.enum(["reading", "plan_to_read", "completed", "on_hold", "dropped"]),
});

async function requireUser() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, user };
}

// Adds to library or changes the category (RLS also enforces ownership).
export async function saveToLibrary(fd: FormData): Promise<void> {
  const parsed = saveSchema.safeParse({ mangaId: fd.get("mangaId"), category: fd.get("category") });
  if (!parsed.success) return;
  const { supabase, user } = await requireUser();
  await supabase.from("library").upsert(
    { user_id: user.id, manga_id: parsed.data.mangaId, category: parsed.data.category },
    { onConflict: "user_id,manga_id" },
  );
  revalidatePath(`/manga/${parsed.data.mangaId}`);
  revalidatePath("/library");
}

export async function removeFromLibrary(fd: FormData): Promise<void> {
  const parsed = z.string().uuid().safeParse(fd.get("mangaId"));
  if (!parsed.success) return;
  const { supabase, user } = await requireUser();
  await supabase.from("library").delete().eq("user_id", user.id).eq("manga_id", parsed.data);
  revalidatePath(`/manga/${parsed.data}`);
  revalidatePath("/library");
}
