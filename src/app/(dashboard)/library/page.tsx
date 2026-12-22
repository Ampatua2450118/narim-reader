import Link from "next/link";
import { redirect } from "next/navigation";
import { LIBRARY_CATEGORIES } from "@/config/constants";
import { MangaCard } from "@/components/manga/manga-card";
import { createClient } from "@/lib/supabase/server";
import type { LibraryRow } from "@/types/db";

export default async function LibraryPage({ searchParams }: { searchParams: Promise<{ cat?: string }> }) {
  const { cat } = await searchParams;
  const active = LIBRARY_CATEGORIES.find((c) => c.value === cat)?.value;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  let query = supabase.from("library").select("category, manga(*)").eq("user_id", user.id).order("added_at", { ascending: false });
  if (active) query = query.eq("category", active);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  const rows = ((data ?? []) as unknown as LibraryRow[]).filter((r) => r.manga);
  const tab = (href: string, label: string, on: boolean) => (
    <Link key={label} href={href} className={`shrink-0 rounded-full px-3 py-1.5 text-sm ${on ? "bg-accent" : "bg-card text-muted"}`}>{label}</Link>
  );
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">My Library</h1>
      <div className="flex gap-2 overflow-x-auto">
        {tab("/library", "All", !active)}
        {LIBRARY_CATEGORIES.map((c) => tab(`/library?cat=${c.value}`, c.label, active === c.value))}
      </div>
      {rows.length === 0 ? (
        <p className="text-muted">Nothing here yet. <Link href="/browse" className="text-accent-2">Browse manga</Link> to add some.</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 [&>a]:w-auto">
          {rows.map((r) => r.manga && <MangaCard key={r.manga.id} manga={r.manga} />)}
        </div>
      )}
    </div>
  );
}
