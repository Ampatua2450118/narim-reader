import { MangaCard } from "@/components/manga/manga-card";
import { recentManga } from "@/services/manga/queries";

export default async function HomePage() {
  const [updated, added] = await Promise.all([recentManga("updated_at"), recentManga("created_at")]);
  const rows = [{ title: "Recently Updated", items: updated }, { title: "Recently Added", items: added }];
  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold">Home</h1>
      {rows.map((r) => (
        <section key={r.title} className="space-y-3">
          <h2 className="text-lg font-medium">{r.title}</h2>
          {r.items.length === 0 ? <p className="text-sm text-muted">Nothing here yet.</p> : (
            <div className="flex gap-4 overflow-x-auto pb-2">{r.items.map((m) => <MangaCard key={m.id} manga={m} />)}</div>
          )}
        </section>
      ))}
    </div>
  );
}
