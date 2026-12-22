import Image from "next/image";
import Link from "next/link";
import type { Manga } from "@/types/db";

export function MangaCard({ manga }: { manga: Manga }) {
  return (
    <Link href={`/manga/${manga.id}`} className="group block w-36 shrink-0 sm:w-44">
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-card">
        {manga.cover_url && (
          <Image src={manga.cover_url} alt="" fill sizes="(max-width:640px) 40vw, 180px"
            className="object-cover transition-transform group-hover:scale-105" />
        )}
        <span className="absolute left-2 top-2 rounded bg-black/60 px-1.5 py-0.5 text-[10px] capitalize">{manga.status}</span>
      </div>
      <p className="mt-2 line-clamp-2 text-sm font-medium">{manga.title}</p>
      <p className="truncate text-xs text-muted">{manga.author ?? "Unknown"} · {manga.type}</p>
    </Link>
  );
}
