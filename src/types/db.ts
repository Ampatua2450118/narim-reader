export type Manga = {
  id: string;
  source_id: string;
  title: string;
  alternative_titles: string[];
  description: string | null;
  cover_url: string | null;
  author: string | null;
  artist: string | null;
  status: string;
  type: string;
  genres: string[];
  content_rating: string;
  release_year: number | null;
  created_at: string;
  updated_at: string;
};
export type Chapter = {
  id: string;
  manga_id: string;
  chapter_number: number;
  title: string | null;
  published_at: string | null;
};
export type LibraryRow = { category: string; manga: Manga | null };
