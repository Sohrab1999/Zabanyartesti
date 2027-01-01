"use client";

import { createPersistedStore } from "../persisted-store";

/**
 * استور «دفترچهٔ شخصی موضوعی» (Custom Word Lists — فاز ۴ گام ۴.۳).
 * کلید با پیشوند استاندارد `visionone:` ذخیره می‌شود تا به‌صورت خودکار در
 * پشتیبان‌گیری (`progress-backup.ts`) و بازیابی پیشرفت کاربر شرکت کند
 * و هیچ تداخلی با نشان‌گذاری ستاره‌دار (`star-store.ts`) نداشته باشد.
 */

export const WORD_LISTS_STORAGE_KEY = "visionone:dict-word-lists:v1";

const MAX_LISTS = 24;
const MAX_WORDS_PER_LIST = 500;
const MAX_NAME_LEN = 40;

export interface WordListFolder {
  id: string;
  name: string;
  isDefault?: boolean;
  words: string[];
  createdAt: number;
}

export const DEFAULT_WORD_LISTS: WordListFolder[] = [
  { id: "final-exam", name: "امتحان نهایی", isDefault: true, words: [], createdAt: 1 },
  { id: "speaking", name: "مکالمه", isDefault: true, words: [], createdAt: 2 },
  { id: "hard-words", name: "واژه‌های سخت", isDefault: true, words: [], createdAt: 3 },
];

const DEFAULT_ID_SET = new Set(DEFAULT_WORD_LISTS.map((d) => d.id));

function normWord(word: string): string {
  return word.trim().toLowerCase().replace(/\s+/g, " ");
}

function sanitizeWords(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item !== "string") continue;
    const clean = item.trim();
    const key = normWord(clean);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
    if (out.length >= MAX_WORDS_PER_LIST) break;
  }
  return out;
}

/** پارس ایمن JSON ذخیره‌شده؛ در برابر دادهٔ خراب مقاوم است و ۳ پوشهٔ پیش‌فرض را تضمین می‌کند */
export function parseWordLists(raw: string): WordListFolder[] {
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return DEFAULT_WORD_LISTS;
    const seenIds = new Set<string>();
    const out: WordListFolder[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== "object") continue;
      const o = item as Partial<WordListFolder>;
      const id = typeof o.id === "string" ? o.id.trim().slice(0, 48) : "";
      const name = typeof o.name === "string" ? o.name.trim().slice(0, MAX_NAME_LEN) : "";
      if (!id || !name || seenIds.has(id)) continue;
      seenIds.add(id);
      out.push({
        id,
        name,
        isDefault: o.isDefault === true || DEFAULT_ID_SET.has(id),
        words: sanitizeWords(o.words),
        createdAt: typeof o.createdAt === "number" && Number.isFinite(o.createdAt) ? o.createdAt : Date.now(),
      });
      if (out.length >= MAX_LISTS) break;
    }
    for (const def of DEFAULT_WORD_LISTS) {
      if (!seenIds.has(def.id)) out.unshift({ ...def, words: [] });
    }
    return out.length > 0 ? out : DEFAULT_WORD_LISTS;
  } catch {
    return DEFAULT_WORD_LISTS;
  }
}

export const wordListsStore = createPersistedStore<WordListFolder[]>({
  key: WORD_LISTS_STORAGE_KEY,
  scope: "global",
  initial: DEFAULT_WORD_LISTS,
  parse: parseWordLists,
});

export function createWordList(rawName: string): WordListFolder | null {
  const name = rawName.trim().slice(0, MAX_NAME_LEN);
  if (!name) return null;
  const cur = wordListsStore.get();
  if (cur.length >= MAX_LISTS) return null;
  const dup = cur.some((l) => l.name.toLowerCase() === name.toLowerCase());
  if (dup) return null;
  const folder: WordListFolder = {
    id: `list-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    name,
    isDefault: false,
    words: [],
    createdAt: Date.now(),
  };
  wordListsStore.set([...cur, folder]);
  return folder;
}

export function renameWordList(listId: string, rawName: string): boolean {
  const name = rawName.trim().slice(0, MAX_NAME_LEN);
  if (!name) return false;
  const cur = wordListsStore.get();
  const target = cur.find((l) => l.id === listId);
  if (!target) return false;
  if (cur.some((l) => l.id !== listId && l.name.toLowerCase() === name.toLowerCase())) return false;
  wordListsStore.set(cur.map((l) => (l.id === listId ? { ...l, name } : l)));
  return true;
}

export function deleteWordList(listId: string): boolean {
  const cur = wordListsStore.get();
  const target = cur.find((l) => l.id === listId);
  if (!target || target.isDefault) return false;
  wordListsStore.set(cur.filter((l) => l.id !== listId));
  return true;
}

export function toggleWordInList(listId: string, word: string): boolean {
  const clean = word.trim();
  const key = normWord(clean);
  if (!key) return false;
  let added = false;
  wordListsStore.update((prev) =>
    prev.map((l) => {
      if (l.id !== listId) return l;
      const exists = l.words.some((w) => normWord(w) === key);
      if (exists) {
        added = false;
        return { ...l, words: l.words.filter((w) => normWord(w) !== key) };
      }
      added = true;
      return { ...l, words: [clean, ...l.words].slice(0, MAX_WORDS_PER_LIST) };
    }),
  );
  return added;
}

export function isWordInList(lists: readonly WordListFolder[], listId: string, word: string): boolean {
  const key = normWord(word);
  if (!key || !listId || listId === "all") return false;
  const folder = lists.find((l) => l.id === listId);
  return Boolean(folder?.words.some((w) => normWord(w) === key));
}

export function getFoldersForWord(lists: readonly WordListFolder[], word: string): WordListFolder[] {
  const key = normWord(word);
  if (!key) return [];
  return lists.filter((l) => l.words.some((w) => normWord(w) === key));
}

export function resetWordLists(): void {
  wordListsStore.set(DEFAULT_WORD_LISTS.map((d) => ({ ...d, words: [] })));
}

export function useWordLists() {
  const lists = wordListsStore.useValue();
  return {
    lists,
    isInFolder: (listId: string, word: string) => isWordInList(lists, listId, word),
    getFoldersForWord: (word: string) => getFoldersForWord(lists, word),
    toggleWord: toggleWordInList,
    createList: createWordList,
    renameList: renameWordList,
    deleteList: deleteWordList,
  };
}
