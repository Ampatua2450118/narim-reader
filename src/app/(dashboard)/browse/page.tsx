import Link from "next/link";
import { z } from "zod";
import { GENRES, SORTS, STATUSES, TYPES } from "@/config/constants";
import { MangaCard } from "@/components/manga/manga-card";
import { PAGE_SIZE, browseManga } from "@/services/manga/queries";

const schema = z.object({
  q: z.string().trim().max(100).optional().catch(undefined),
  genre: z.enum(GENRES).optional().catch(undefined),
  status: z.enum(STATUSES).optional().catch(undefined),
  type: z.enum(TYPES).optional().catch(undefined),
  sort: z.enum(SORTS).catch("updated"),
  page: z.coerce.number().int().min(1).catch(1),
});

const sel = "rounded-lg border border-white/10 bg-bg-2 px-2 py-2 text-sm";

function Select({ name, value, options, label }: { name: string; value?: string; options: readonly string[]; label: string }) {
  return (
    <select name={name} defaultValue={value ?? ""} aria-label={label} className={sel}>
      <option value="">{label}</option>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}

export default async function BrowsePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const raw = await searchParams;
  const flat = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]));
  const p = schema.parse(flat);
  const { items, total } = await browseManga(p);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const link = (page: number) => {
    const qs = new URLSearchParams();
    Object.entries({ ...p, page }).forEach(([k, v]) => { if (v !== undefined && v !== "") qs.set(k, String(v)); });
    return `/browse?${qs}`;
  };
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Browse</h1>
      <form className="flex flex-wrap gap-2">
        <input name="q" defaultValue={p.q} placeholder="Search titles…" aria-label="Search" className={`${sel} min-w-48 flex-1`} />
        <Select name="genre" value={p.genre} options={GENRES} label="Genre" />
        <Select name="status" value={p.status} options={STATUSES} label="Status" />
        <Select name="type" value={p.type} options={TYPES} label="Type" />
        <select name="sort" defaultValue={p.sort} aria-label="Sort" className={sel}>
          <option value="updated">Recently updated</option>
          <option value="added">Recently added</option>
          <option value="title">A–Z</option>
        </select>
        <button className="rounded-lg bg-accent px-4 py-2 text-sm font-medium">Apply</button>
      </form>
      {items.length === 0 ? <p className="text-muted">No manga match these filters.</p> : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 [&>a]:w-auto">
          {items.map((m) => <MangaCard key={m.id} manga={m} />)}
        </div>
      )}
      <nav className="flex items-center justify-center gap-4 text-sm">
        {p.page > 1 && <Link href={link(p.page - 1)} className="text-accent-2">← Prev</Link>}
        <span className="text-muted">Page {p.page} of {pages}</span>
        {p.page < pages && <Link href={link(p.page + 1)} className="text-accent-2">Next →</Link>}
      </nav>
    </div>
  );
}
