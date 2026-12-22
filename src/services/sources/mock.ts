import type { MangaSource, SourceChapter, SourceManga, SourcePage } from "./types";

// Built-in sample source. Serves fictional data only; matches the seed.sql rows.
const base = { alternativeTitles: [] as string[], genres: [] as string[], language: "en" };
const SAMPLE: SourceManga[] = [
  { ...base, sourceMangaId: "m1", title: "Skybound Courier", alternativeTitles: ["Sora no Haitatsu"], description: "A rooftop courier delivers parcels between floating cities.", coverUrl: "https://picsum.photos/seed/skybound/400/600", author: "A. Reyes", artist: "A. Reyes", status: "ongoing", type: "manga", genres: ["Adventure", "Fantasy"], releaseYear: 2021 },
  { ...base, sourceMangaId: "m2", title: "Midnight Ledger", description: "An accountant discovers the books of a city run by spirits.", coverUrl: "https://picsum.photos/seed/ledger/400/600", author: "K. Lim", artist: "J. Park", status: "completed", type: "manhwa", genres: ["Mystery", "Supernatural"], releaseYear: 2019 },
  { ...base, sourceMangaId: "m3", title: "Tea House Tactics", alternativeTitles: ["Chaya Senjutsu"], description: "Rival strategists settle every dispute over tea and chess.", coverUrl: "https://picsum.photos/seed/teahouse/400/600", author: "M. Santos", artist: "M. Santos", status: "hiatus", type: "manga", genres: ["Slice of Life", "Comedy"], releaseYear: 2022 },
  { ...base, sourceMangaId: "m4", title: "Neon Monastery", description: "Monks in a cyberpunk megacity guard a forgotten archive.", coverUrl: "https://picsum.photos/seed/neon/400/600", author: "L. Chen", artist: "L. Chen", status: "ongoing", type: "manhua", genres: ["Sci-Fi", "Action"], releaseYear: 2023 },
].map(({ language: _l, ...m }) => m) as SourceManga[];

const find = (id: string) => SAMPLE.find((m) => m.sourceMangaId === id);

export const mockSource: MangaSource = {
  id: "mock",
  name: "Sample Source",
  language: "en",
  isEnabled: () => true,
  async search(query) {
    const q = query.toLowerCase();
    return SAMPLE.filter((m) => m.title.toLowerCase().includes(q));
  },
  async browse(page) { return page === 1 ? SAMPLE : []; },
  async getMangaDetails(id) {
    const m = find(id);
    if (!m) throw new Error("Manga not found");
    return m;
  },
  // Skybound Courier has one extra chapter (c6) so the first sync demonstrates an update.
  async getChapters(id): Promise<SourceChapter[]> {
    const count = id === "m1" ? 6 : 5;
    return Array.from({ length: count }, (_, i) => ({
      sourceChapterId: `c${i + 1}`, chapterNumber: i + 1, title: `Chapter ${i + 1}`, language: "en",
    }));
  },
  async getChapterPages(id, chapterId): Promise<SourcePage[]> {
    return Array.from({ length: 10 }, (_, i) => ({
      pageNumber: i + 1, imageUrl: `https://picsum.photos/seed/${id}-${chapterId}-${i + 1}/800/1200`,
    }));
  },
  async getLatestUpdates(page) { return page === 1 ? SAMPLE : []; },
};
