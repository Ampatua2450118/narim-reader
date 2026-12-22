import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { LibraryControls } from "@/components/manga/library-controls";
import { createClient } from "@/lib/supabase/server";
import { getChapters, getManga } from "@/services/manga/queries";
import { markChapter } from "@/services/reading/actions";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ order?: string; cq?: string; unread?: string }> };
type Prog = { chapter_id: string; completed: boolean; last_read_at: string };

export default async function MangaPage({ params, searchParams }: Props) {
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const { order, cq, unread } = await searchParams;
  const asc = order === "asc";
  const onlyUnread = unread === "1";
  const manga = await getManga(id);
  if (!manga) notFound();

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const [chapters, lib, prog] = await Promise.all([
    getChapters(id, asc),
    supabase.from("library").select("category").eq("user_id", user.id).eq("manga_id", id).maybeSingle(),
    supabase.from("reading_progress").select("chapter_id, completed, last_read_at").eq("user_id", user.id).eq("manga_id", id),
  ]);
  const progress = (prog.data ?? []) as Prog[];
  const read = new Set(progress.filter((r) => r.completed).map((r) => r.chapter_id));
  const latest = [...progress].sort((a, b) => b.last_read_at.localeCompare(a.last_read_at))[0];
  const firstChapter = chapters.reduce<(typeof chapters)[number] | undefined>(
    (min, c) => (!min || c.chapter_number < min.chapter_number ? c : min), undefined);
  const readerId = latest?.chapter_id ?? firstChapter?.id;

  const needle = (cq ?? "").trim().toLowerCase().slice(0, 50);
  const shown = chapters
    .filter((c) => !needle || `${c.chapter_number} ${c.title ?? ""}`.toLowerCase().includes(needle))
    .filter((c) => !onlyUnread || !read.has(c.id));
  const category = (lib.data as { category: string } | null)?.category ?? null;
  const qs = (o: Record<string, string | undefined>) => {
    const u = new URLSearchParams();
    Object.entries({ order: asc ? "asc" : "desc", cq, unread: onlyUnread ? "1" : undefined, ...o })
      .forEach(([k, v]) => { if (v) u.set(k, v); });
    return `/manga/${id}?${u}`;
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex gap-4">
        <div className="relative aspect-[2/3] w-32 shrink-0 overflow-hidden rounded-xl bg-card sm:w-44">
          {manga.cover_url && <Image src={manga.cover_url} alt="" fill sizes="180px" className="object-cover" priority />}
        </div>
        <div className="min-w-0 space-y-2">
          <h1 className="text-xl font-semibold sm:text-2xl">{manga.title}</h1>
          {manga.alternative_titles.length > 0 && <p className="text-xs text-muted">{manga.alternative_titles.join(" · ")}</p>}
          <p className="text-sm text-muted">
            {[manga.author, manga.artist && manga.artist !== manga.author ? manga.artist : null].filter(Boolean).join(" / ")}
          </p>
          <p className="text-sm capitalize text-muted">{manga.status} · {manga.type}{manga.release_year ? ` · ${manga.release_year}` : ""}</p>
          <div className="flex flex-wrap gap-1">
            {manga.genres.map((g) => <span key={g} className="rounded-full bg-card px-2 py-0.5 text-xs">{g}</span>)}
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {readerId && (
          <Link href={`/reader/${id}/${readerId}`} className="rounded-lg bg-accent-2 px-4 py-2 text-sm font-medium text-black">
            {latest ? "Continue Reading" : "Start Reading"}
          </Link>
        )}
        <LibraryControls mangaId={id} current={category} />
      </div>
      {manga.description && <p className="text-sm leading-relaxed text-muted">{manga.description}</p>}

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-medium">Chapters ({shown.length})</h2>
          <div className="flex flex-wrap gap-2">
            <form className="flex gap-2">
              <input type="hidden" name="order" value={asc ? "asc" : "desc"} />
              {onlyUnread && <input type="hidden" name="unread" value="1" />}
              <input name="cq" defaultValue={cq} placeholder="Search chapters" aria-label="Search chapters"
                className="w-32 rounded-lg border border-white/10 bg-bg-2 px-2 py-1.5 text-sm" />
            </form>
            <Link href={qs({ unread: onlyUnread ? undefined : "1" })} className="rounded-lg bg-card px-3 py-1.5 text-sm">{onlyUnread ? "Show all" : "Unread only"}</Link>
            <Link href={qs({ order: asc ? "desc" : "asc" })} className="rounded-lg bg-card px-3 py-1.5 text-sm">{asc ? "Oldest first" : "Newest first"}</Link>
          </div>
        </div>
        {shown.length === 0 ? <p className="text-sm text-muted">No chapters found.</p> : (
          <ul className="divide-y divide-white/5 rounded-xl bg-card">
            {shown.map((c) => {
              const isRead = read.has(c.id);
              return (
                <li key={c.id} className="flex items-center gap-3 px-4 py-3 text-sm">
                  <Link href={`/reader/${id}/${c.id}`} className={`min-w-0 flex-1 truncate ${isRead ? "text-muted" : ""}`}>
                    Ch. {c.chapter_number}{c.title ? ` – ${c.title}` : ""}
                  </Link>
                  <span className="hidden text-xs text-muted sm:inline">{c.published_at ? new Date(c.published_at).toLocaleDateString() : ""}</span>
                  <form action={markChapter}>
                    <input type="hidden" name="mangaId" value={id} />
                    <input type="hidden" name="chapterId" value={c.id} />
                    <input type="hidden" name="read" value={isRead ? "0" : "1"} />
                    <button className="text-xs text-accent-2">{isRead ? "Mark unread" : "Mark read"}</button>
                  </form>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
