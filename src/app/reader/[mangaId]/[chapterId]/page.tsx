import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { z } from "zod";
import { Reader } from "@/components/reader/reader";
import { createClient } from "@/lib/supabase/server";
import { getChapters, getManga } from "@/services/manga/queries";
import { readerSettingsSchema } from "@/services/reading/schema";

type Props = { params: Promise<{ mangaId: string; chapterId: string }> };

export default async function ReaderPage({ params }: Props) {
  const raw = await params;
  const ids = z.object({ mangaId: z.string().uuid(), chapterId: z.string().uuid() }).safeParse(raw);
  if (!ids.success) notFound();
  const { mangaId, chapterId } = ids.data;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [manga, chapters, pagesRes, progRes, setRes] = await Promise.all([
    getManga(mangaId),
    getChapters(mangaId, true),
    supabase.from("chapter_pages").select("page_number,image_url").eq("chapter_id", chapterId).order("page_number"),
    supabase.from("reading_progress").select("last_page").eq("user_id", user.id).eq("chapter_id", chapterId).maybeSingle(),
    supabase.from("user_settings").select("reader_mode,reading_direction,page_scaling,settings").eq("user_id", user.id).maybeSingle(),
  ]);
  const idx = chapters.findIndex((c) => c.id === chapterId);
  const chapter = chapters[idx];
  if (!manga || !chapter) notFound();

  const pages = ((pagesRes.data ?? []) as { image_url: string }[]).map((p) => p.image_url);
  if (pages.length === 0) {
    return (
      <main className="grid min-h-dvh place-items-center p-6 text-center">
        <div className="space-y-3">
          <p className="text-muted">This chapter has no pages available.</p>
          <Link href={`/manga/${mangaId}`} className="text-accent-2">Back to manga</Link>
        </div>
      </main>
    );
  }

  const row = setRes.data as { reader_mode: string; reading_direction: string; page_scaling: string; settings: Record<string, unknown> } | null;
  const settings = readerSettingsSchema.parse({
    mode: row?.reader_mode, direction: row?.reading_direction, scaling: row?.page_scaling,
    background: row?.settings?.background, showPageNumber: row?.settings?.showPageNumber,
  });
  const saved = (progRes.data as { last_page: number } | null)?.last_page ?? 1;

  return (
    <Reader
      mangaId={mangaId}
      mangaTitle={manga.title}
      chapter={{ id: chapter.id, number: chapter.chapter_number }}
      pages={pages}
      chapters={chapters.map((c) => ({ id: c.id, number: c.chapter_number }))}
      initialPage={Math.min(saved, pages.length)}
      prevId={chapters[idx - 1]?.id ?? null}
      nextId={chapters[idx + 1]?.id ?? null}
      settings={settings}
    />
  );
}
