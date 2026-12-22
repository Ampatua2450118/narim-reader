"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, MouseEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ChevronLeft, ChevronRight, Maximize, Minimize, Settings, ZoomIn, ZoomOut } from "lucide-react";
import { saveProgress, saveReaderSettings } from "@/services/reading/actions";
import { DIRECTIONS, READER_MODES, SCALINGS, type ReaderSettings } from "@/services/reading/schema";

type Props = {
  mangaId: string;
  mangaTitle: string;
  chapter: { id: string; number: number };
  pages: string[];
  chapters: { id: string; number: number }[];
  initialPage: number;
  prevId: string | null;
  nextId: string | null;
  settings: ReaderSettings;
};

const BACKGROUNDS: [string, string][] = [["Black", "#000000"], ["Dark", "#0b0d12"], ["Gray", "#2a2a2a"], ["White", "#ffffff"]];
const sel = "rounded bg-white/10 px-2 py-1 text-xs text-white";

export function Reader(p: Props) {
  const router = useRouter();
  const total = p.pages.length;
  const [s, setS] = useState(p.settings);
  const [page, setPage] = useState(Math.max(1, Math.min(p.initialPage, total)));
  const [bar, setBar] = useState(true);
  const [panel, setPanel] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [full, setFull] = useState(false);
  const [loaded, setLoaded] = useState<Set<number>>(new Set());
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const scroll = s.mode === "vertical" || s.mode === "webtoon";
  const step = s.mode === "double" ? 2 : 1;
  const first = s.mode === "double" ? page - ((page - 1) % 2) : page;
  const lastShown = scroll ? page : Math.min(first + step - 1, total);

  const goChapter = (id: string | null) => { if (id) router.push(`/reader/${p.mangaId}/${id}`); };
  const next = () => { if (!scroll) { first + step > total ? goChapter(p.nextId) : setPage(first + step); } };
  const prev = () => { if (!scroll) { first <= 1 ? goChapter(p.prevId) : setPage(Math.max(1, first - step)); } };
  const jump = (n: number) => { setPage(n); if (scroll) refs.current[n - 1]?.scrollIntoView(); };
  const update = (patch: Partial<ReaderSettings>) => {
    const merged = { ...s, ...patch };
    setS(merged);
    void saveReaderSettings(merged);
  };
  const toggleFull = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen();
      setFull(!document.fullscreenElement);
    } catch { /* fullscreen unsupported */ }
  };

  // Debounced progress sync to Supabase.
  useEffect(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      void saveProgress({ mangaId: p.mangaId, chapterId: p.chapter.id, page: first, completed: lastShown >= total });
    }, 800);
    return () => clearTimeout(timer.current);
  }, [page, s.mode]); // eslint-disable-line react-hooks/exhaustive-deps

  // Scroll modes: track the page crossing the viewport centre.
  useEffect(() => {
    if (!scroll) return;
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setPage(Number((e.target as HTMLElement).dataset.page)); });
    }, { rootMargin: "-50% 0px -50% 0px" });
    refs.current.forEach((el) => el && obs.observe(el));
    return () => obs.disconnect();
  }, [scroll, total]);

  // Resume position in scroll modes.
  useEffect(() => { if (scroll && p.initialPage > 1) refs.current[p.initialPage - 1]?.scrollIntoView(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Paged modes: preload the next couple of spreads only (never the whole chapter).
  useEffect(() => {
    if (scroll) return;
    for (let i = first; i < Math.min(total, first + step * 3 - 1); i++) { const im = new Image(); im.src = p.pages[i] ?? ""; }
  }, [first, scroll]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") (s.direction === "rtl" ? prev : next)();
      if (e.key === "ArrowLeft") (s.direction === "rtl" ? next : prev)();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const tap = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    if (scroll || (x >= 0.3 && x <= 0.7)) setBar((b) => !b);
    else if (x < 0.3) (s.direction === "rtl" ? next : prev)();
    else (s.direction === "rtl" ? prev : next)();
  };

  const spread = s.mode === "double" ? [first, first + 1].filter((n) => n <= total) : [first];
  const pagedStyle = (): CSSProperties => {
    if (s.scaling === "original") return {};
    if (s.scaling === "fit_height") return { height: `${zoom}dvh`, width: "auto", maxWidth: "none" };
    return { width: `${zoom / spread.length}vw`, maxWidth: "none", height: "auto" };
  };
  const barCls = `fixed inset-x-0 z-30 bg-black/85 p-2 text-sm text-white transition-opacity ${bar ? "" : "pointer-events-none opacity-0"}`;

  return (
    <div style={{ background: s.background }} className="min-h-dvh">
      <div className={`${barCls} top-0 flex items-center gap-2`}>
        <Link href={`/manga/${p.mangaId}`} aria-label="Back to manga"><ArrowLeft size={20} /></Link>
        <span className="min-w-0 flex-1 truncate">{p.mangaTitle} · Ch. {p.chapter.number}</span>
        <button aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(50, z - 25))}><ZoomOut size={20} /></button>
        <button aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(300, z + 25))}><ZoomIn size={20} /></button>
        <button aria-label="Fullscreen" onClick={toggleFull}>{full ? <Minimize size={20} /> : <Maximize size={20} />}</button>
        <button aria-label="Reader settings" onClick={() => setPanel((v) => !v)}><Settings size={20} /></button>
      </div>

      {scroll ? (
        <div className="overflow-x-auto" onClick={tap}>
          <div className="mx-auto" style={{ width: s.scaling === "original" ? "auto" : `${zoom}%`, maxWidth: zoom === 100 && s.scaling !== "original" ? "48rem" : "none" }}>
            {p.pages.map((src, i) => (
              <div key={src} data-page={i + 1} ref={(el) => { refs.current[i] = el; }}
                style={loaded.has(i) ? undefined : { aspectRatio: "2 / 3" }} className={s.mode === "vertical" ? "mb-2" : ""}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={`Page ${i + 1}`} loading="lazy" draggable={false}
                  onLoad={() => setLoaded((prev) => new Set(prev).add(i))}
                  className={s.scaling === "original" ? "mx-auto block max-w-none" : "block h-auto w-full"} />
              </div>
            ))}
            <div className="flex justify-center gap-3 p-8 text-sm text-white">
              {p.prevId && <button className={sel} onClick={() => goChapter(p.prevId)}>Previous chapter</button>}
              {p.nextId ? <button className="rounded bg-accent px-3 py-1" onClick={() => goChapter(p.nextId)}>Next chapter</button>
                : <Link href={`/manga/${p.mangaId}`} className={sel}>Back to manga</Link>}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex h-dvh overflow-auto" onClick={tap}>
          <div className={`m-auto flex ${s.direction === "rtl" ? "flex-row-reverse" : ""}`}>
            {spread.map((n) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={n} src={p.pages[n - 1]} alt={`Page ${n}`} draggable={false} style={pagedStyle()} className="block select-none" />
            ))}
          </div>
        </div>
      )}

      {s.showPageNumber && (
        <span className="pointer-events-none fixed bottom-14 right-3 z-20 rounded bg-black/60 px-2 py-0.5 text-xs text-white">{lastShown} / {total}</span>
      )}

      {panel && bar && (
        <div className="fixed inset-x-0 bottom-14 z-40 grid grid-cols-2 gap-2 bg-black/95 p-3 text-xs text-white">
          <label className="space-y-1"><span>Mode</span>
            <select className={`${sel} w-full`} value={s.mode} onChange={(e) => update({ mode: READER_MODES.find((m) => m === e.target.value) ?? "vertical" })}>
              {READER_MODES.map((m) => <option key={m} value={m}>{m}</option>)}</select></label>
          <label className="space-y-1"><span>Direction</span>
            <select className={`${sel} w-full`} value={s.direction} onChange={(e) => update({ direction: DIRECTIONS.find((d) => d === e.target.value) ?? "ltr" })}>
              {DIRECTIONS.map((d) => <option key={d} value={d}>{d === "ltr" ? "Left to right" : "Right to left"}</option>)}</select></label>
          <label className="space-y-1"><span>Page fit</span>
            <select className={`${sel} w-full`} value={s.scaling} onChange={(e) => update({ scaling: SCALINGS.find((c) => c === e.target.value) ?? "fit_width" })}>
              {SCALINGS.map((c) => <option key={c} value={c}>{c.replace("_", " ")}</option>)}</select></label>
          <label className="space-y-1"><span>Background</span>
            <select className={`${sel} w-full`} value={s.background} onChange={(e) => update({ background: e.target.value })}>
              {BACKGROUNDS.map(([n, v]) => <option key={v} value={v}>{n}</option>)}</select></label>
          <label className="col-span-2 flex items-center gap-2">
            <input type="checkbox" checked={s.showPageNumber} onChange={(e) => update({ showPageNumber: e.target.checked })} /> Show page number</label>
        </div>
      )}

      <div className={`${barCls} bottom-0 flex items-center gap-2`}>
        <button aria-label="Previous chapter" disabled={!p.prevId} className="disabled:opacity-30" onClick={() => goChapter(p.prevId)}><ChevronLeft size={22} /></button>
        <input type="range" min={1} max={total} value={Math.min(page, total)} onChange={(e) => jump(Number(e.target.value))}
          aria-label="Page" className="min-w-0 flex-1" dir={s.direction === "rtl" && !scroll ? "rtl" : "ltr"} />
        <select aria-label="Chapter" className={sel} value={p.chapter.id} onChange={(e) => goChapter(e.target.value)}>
          {p.chapters.map((c) => <option key={c.id} value={c.id}>Ch. {c.number}</option>)}
        </select>
        <button aria-label="Next chapter" disabled={!p.nextId} className="disabled:opacity-30" onClick={() => goChapter(p.nextId)}><ChevronRight size={22} /></button>
      </div>
    </div>
  );
}
