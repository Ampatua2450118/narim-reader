import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { clearHistory, clearHistoryItem } from "@/services/reading/actions";

type Row = {
  id: string; chapter_id: string; manga_id: string; page_number: number; read_at: string;
  manga: { title: string; cover_url: string | null } | null;
  chapters: { chapter_number: number; title: string | null } | null;
};

export default async function HistoryPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data, error } = await supabase.from("reading_history")
    .select("id, chapter_id, manga_id, page_number, read_at, manga(title,cover_url), chapters(chapter_number,title)")
    .eq("user_id", user.id).order("read_at", { ascending: false }).limit(50);
  if (error) throw new Error(error.message);
  const rows = (data ?? []) as unknown as Row[];

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">History</h1>
        {rows.length > 0 && (
          <form action={clearHistory}><button className="rounded-lg border border-white/10 px-3 py-1.5 text-sm text-muted hover:text-fg">Clear all</button></form>
        )}
      </div>
      {rows.length === 0 ? <p className="text-muted">Nothing read yet.</p> : (
        <ul className="space-y-2">
          {rows.map((r) => (
            <li key={r.id} className="flex items-center gap-3 rounded-xl bg-card p-2">
              <Link href={`/reader/${r.manga_id}/${r.chapter_id}`} className="flex min-w-0 flex-1 items-center gap-3">
                <div className="relative h-16 w-11 shrink-0 overflow-hidden rounded bg-bg-2">
                  {r.manga?.cover_url && <Image src={r.manga.cover_url} alt="" fill sizes="44px" className="object-cover" />}
                </div>
                <div className="min-w-0 text-sm">
                  <p className="truncate font-medium">{r.manga?.title ?? "Unknown"}</p>
                  <p className="text-xs text-muted">Ch. {r.chapters?.chapter_number} · page {r.page_number}</p>
                  <p className="text-xs text-muted">{new Date(r.read_at).toLocaleString()}</p>
                </div>
              </Link>
              <form action={clearHistoryItem}>
                <input type="hidden" name="id" value={r.id} />
                <button className="px-2 text-xs text-muted hover:text-fg">Remove</button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
