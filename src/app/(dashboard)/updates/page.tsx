import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { markAllUpdatesRead } from "@/services/library/updates";
import { markChapter } from "@/services/reading/actions";

type Row = {
  id: string; manga_id: string; chapter_number: number; title: string | null; published_at: string | null;
  manga: { title: string; cover_url: string | null } | null;
};

export default async function UpdatesPage({ searchParams }: { searchParams: Promise<{ unread?: string; order?: string }> }) {
  const { unread, order } = await searchParams;
  const onlyUnread = unread === "1";
  const asc = order === "asc";
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const lib = await supabase.from("library").select("manga_id").eq("user_id", user.id);
  const ids = ((lib.data ?? []) as { manga_id: string }[]).map((r) => r.manga_id);

  let rows: Row[] = [];
  const read = new Set<string>();
  if (ids.length > 0) {
    const [chs, prog] = await Promise.all([
      supabase.from("chapters").select("id, manga_id, chapter_number, title, published_at, manga(title,cover_url)")
        .in("manga_id", ids).order("published_at", { ascending: asc }).limit(100),
      supabase.from("reading_progress").select("chapter_id").eq("user_id", user.id).eq("completed", true).in("manga_id", ids),
    ]);
    if (chs.error) throw new Error(chs.error.message);
    rows = (chs.data ?? []) as unknown as Row[];
    ((prog.data ?? []) as { chapter_id: string }[]).forEach((r) => read.add(r.chapter_id));
  }
  const shown = onlyUnread ? rows.filter((r) => !read.has(r.id)) : rows;
  const pill = "rounded-lg bg-card px-3 py-1.5 text-sm";

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-semibold">Updates</h1>
      {ids.length === 0 ? (
        <p className="text-muted">Add manga to your <Link href="/library" className="text-accent-2">library</Link> to see new chapters here.</p>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            <Link href={`/updates?${new URLSearchParams({ ...(onlyUnread ? {} : { unread: "1" }), ...(asc ? { order: "asc" } : {}) })}`} className={pill}>
              {onlyUnread ? "Show all" : "Unread only"}
            </Link>
            <Link href={`/updates?${new URLSearchParams({ ...(onlyUnread ? { unread: "1" } : {}), ...(asc ? {} : { order: "asc" }) })}`} className={pill}>
              {asc ? "Oldest first" : "Newest first"}
            </Link>
            <form action={markAllUpdatesRead}><button className={pill}>Mark all as read</button></form>
          </div>
          {shown.length === 0 ? <p className="text-muted">No updates to show.</p> : (
            <ul className="space-y-2">
              {shown.map((r) => {
                const isRead = read.has(r.id);
                return (
                  <li key={r.id} className="flex items-center gap-3 rounded-xl bg-card p-2">
                    <Link href={`/reader/${r.manga_id}/${r.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                      <div className="relative h-16 w-11 shrink-0 overflow-hidden rounded bg-bg-2">
                        {r.manga?.cover_url && <Image src={r.manga.cover_url} alt="" fill sizes="44px" className="object-cover" />}
                      </div>
                      <div className="min-w-0 text-sm">
                        <p className="truncate font-medium">{r.manga?.title}</p>
                        <p className={`truncate text-xs ${isRead ? "text-muted" : ""}`}>Ch. {r.chapter_number}{r.title ? ` – ${r.title}` : ""}</p>
                        <p className="text-xs text-muted">{r.published_at ? new Date(r.published_at).toLocaleDateString() : ""}{isRead ? " · Read" : " · Unread"}</p>
                      </div>
                    </Link>
                    <form action={markChapter}>
                      <input type="hidden" name="mangaId" value={r.manga_id} />
                      <input type="hidden" name="chapterId" value={r.id} />
                      <input type="hidden" name="read" value={isRead ? "0" : "1"} />
                      <button className="px-2 text-xs text-accent-2">{isRead ? "Unread" : "Mark read"}</button>
                    </form>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
