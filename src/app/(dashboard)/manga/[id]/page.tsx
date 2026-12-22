import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { LibraryControls } from "@/components/manga/library-controls";
import { createClient } from "@/lib/supabase/server";
import { getChapters, getManga } from "@/services/manga/queries";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ order?: string; cq?: string }> };

export default async function MangaPage({ params, searchParams }: Props) {
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const { order, cq } = await searchParams;
  const asc = order === "asc";
  const manga = await getManga(id);
  if (!manga) notFound();

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const [chapters, lib, prog] = await Promise.all([
    getChapters(id, asc),
    supabase.from("library").select("category").eq("user_id", user.id).eq("manga_id", id).maybeSingle(),
    supabase.from("reading_progress").select("chapter_id").eq("user_id", user.id).eq("manga_id", id).eq("completed", true),
  ]);
  const read = new Set((prog.data ?? []).map((r: { chapter_id: string }) => r.chapter_id));
  const needle = (cq ?? "").trim().toLowerCase().slice(0, 50);
  const shown = needle ? chapters.filter((c) => `${c.chapter_number} ${c.title ?? ""}`.toLowerCase().includes(needle)) : chapters;
  const category = (lib.data as { category: string } | null)?.category ?? null;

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
      <LibraryControls mangaId={id} current={category} />
      {manga.description && <p className="text-sm leading-relaxed text-muted">{manga.description}</p>}

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-medium">Chapters ({shown.length})</h2>
          <div className="flex gap-2">
            <form className="flex gap-2">
              <input type="hidden" name="order" value={asc ? "asc" : "desc"} />
              <input name="cq" defaultValue={cq} placeholder="Search chapters" aria-label="Search chapters"
                className="w-36 rounded-lg border border-white/10 bg-bg-2 px-2 py-1.5 text-sm" />
            </form>
            <Link href={`/manga/${id}?order=${asc ? "desc" : "asc"}${cq ? `&cq=${encodeURIComponent(cq)}` : ""}`}
              className="rounded-lg bg-card px-3 py-1.5 text-sm">{asc ? "Oldest first" : "Newest first"}</Link>
          </div>
        </div>
        {shown.length === 0 ? <p className="text-sm text-muted">No chapters found.</p> : (
          <ul className="divide-y divide-white/5 rounded-xl bg-card">
            {shown.map((c) => (
              <li key={c.id} className="flex items-center justify-between px-4 py-3 text-sm">
                <span className={read.has(c.id) ? "text-muted" : ""}>Ch. {c.chapter_number}{c.title ? ` – ${c.title}` : ""}</span>
                <span className="text-xs text-muted">
                  {read.has(c.id) ? "Read · " : ""}{c.published_at ? new Date(c.published_at).toLocaleDateString() : ""}
                </span>
              </li>
            ))}
          </ul>
        )}
        <p className="text-xs text-muted">Reading chapters arrives in Stage 4.</p>
      </section>
    </div>
  );
}
