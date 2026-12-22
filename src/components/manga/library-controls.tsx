import { LIBRARY_CATEGORIES } from "@/config/constants";
import { removeFromLibrary, saveToLibrary } from "@/services/library/actions";

export function LibraryControls({ mangaId, current }: { mangaId: string; current: string | null }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <form action={saveToLibrary} className="flex gap-2">
        <input type="hidden" name="mangaId" value={mangaId} />
        <select name="category" defaultValue={current ?? "plan_to_read"} aria-label="Library category"
          className="rounded-lg border border-white/10 bg-bg-2 px-2 py-2 text-sm">
          {LIBRARY_CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
        <button className="rounded-lg bg-accent px-4 py-2 text-sm font-medium">
          {current ? "Update" : "Add to Library"}
        </button>
      </form>
      {current && (
        <form action={removeFromLibrary}>
          <input type="hidden" name="mangaId" value={mangaId} />
          <button className="rounded-lg border border-white/10 px-4 py-2 text-sm text-muted hover:text-fg">Remove</button>
        </form>
      )}
    </div>
  );
}
