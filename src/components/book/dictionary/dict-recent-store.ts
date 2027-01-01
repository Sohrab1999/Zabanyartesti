import { createPersistedStore } from "@/lib/persisted-store";

const RECENT_LIMIT = 8;
const EMPTY_RECENT: string[] = [];

export const recentDictStore = createPersistedStore<string[]>({
  key: "visionone:dict-recent",
  scope: "global",
  initial: EMPTY_RECENT,
  parse: (raw) => {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string")
      : EMPTY_RECENT;
  },
});

export function pushRecentDictSearch(word: string): void {
  const clean = word.trim();
  if (!clean) return;
  const cur = recentDictStore.get();
  recentDictStore.set(
    [clean, ...cur.filter((w) => w.toLowerCase() !== clean.toLowerCase())].slice(0, RECENT_LIMIT),
  );
}

export function clearRecentDictSearches(): void {
  recentDictStore.set(EMPTY_RECENT);
}
