import { createJsonFeedSource } from "./json-feed";
import { mockSource } from "./mock";
import type { MangaSource } from "./types";

// To add a provider: implement MangaSource and append it here.
const sources: MangaSource[] = [mockSource, createJsonFeedSource()];

export const listSources = (): MangaSource[] => sources;
export const getSource = (id: string): MangaSource | undefined => sources.find((s) => s.id === id);
export const enabledSources = (): MangaSource[] => sources.filter((s) => s.isEnabled());
