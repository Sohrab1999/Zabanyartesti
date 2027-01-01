"use client";

import { useSyncExternalStore } from "react";

export interface SavedSentenceItem {
  id: string;
  bookId: string;
  bookTitle: string;
  readingId: string;
  readingTitleFa: string;
  paragraphIndex: number;
  en: string;
  fa: string;
  savedAt: number;
}

const STORAGE_KEY = "visionone:saved-sentences-v1";
const EVENT_NAME = "visionone:saved-sentences-changed";
const EMPTY_LIST: SavedSentenceItem[] = [];

let cachedRaw: string | null | undefined;
let cachedList: SavedSentenceItem[] = EMPTY_LIST;

function normalizeItem(raw: unknown): SavedSentenceItem | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  const id = typeof o.id === "string" ? o.id.trim() : "";
  const en = typeof o.en === "string" ? o.en.trim() : "";
  if (!id || !en) return null;
  return {
    id,
    bookId: typeof o.bookId === "string" ? o.bookId : "",
    bookTitle: typeof o.bookTitle === "string" ? o.bookTitle : "",
    readingId: typeof o.readingId === "string" ? o.readingId : "",
    readingTitleFa: typeof o.readingTitleFa === "string" ? o.readingTitleFa : "",
    paragraphIndex:
      typeof o.paragraphIndex === "number" && Number.isFinite(o.paragraphIndex)
        ? Math.max(0, Math.floor(o.paragraphIndex))
        : 0,
    en,
    fa: typeof o.fa === "string" ? o.fa : "",
    savedAt: typeof o.savedAt === "number" && Number.isFinite(o.savedAt) ? o.savedAt : 0,
  };
}

export function listSavedSentences(): SavedSentenceItem[] {
  if (typeof window === "undefined") return EMPTY_LIST;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (cachedRaw === raw) return cachedList;
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    const list = Array.isArray(parsed)
      ? parsed.map(normalizeItem).filter((x): x is SavedSentenceItem => x !== null)
      : EMPTY_LIST;
    cachedRaw = raw;
    cachedList = list;
    return list;
  } catch {
    return EMPTY_LIST;
  }
}

function writeList(next: SavedSentenceItem[]): void {
  try {
    const raw = JSON.stringify(next);
    cachedRaw = raw;
    cachedList = next;
    window.localStorage.setItem(STORAGE_KEY, raw);
    window.dispatchEvent(new Event(EVENT_NAME));
  } catch { /* ignore storage errors */ }
}

export function toggleSavedSentence(item: Omit<SavedSentenceItem, "savedAt">): boolean {
  const current = listSavedSentences();
  const exists = current.some((s) => s.id === item.id);
  if (exists) {
    writeList(current.filter((s) => s.id !== item.id));
    return false;
  }
  const entry: SavedSentenceItem = { ...item, savedAt: Date.now() };
  writeList([entry, ...current]);
  return true;
}

export function removeSavedSentence(id: string): void {
  const current = listSavedSentences();
  writeList(current.filter((s) => s.id !== id));
}

export function subscribeSavedSentences(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(EVENT_NAME, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT_NAME, cb);
    window.removeEventListener("storage", cb);
  };
}

export function useSavedSentences(): SavedSentenceItem[] {
  return useSyncExternalStore(
    subscribeSavedSentences,
    listSavedSentences,
    () => EMPTY_LIST,
  );
}
