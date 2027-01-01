"use client";

import { toast } from "sonner";
import { normalizeBookId } from "@/app/api/_lib/book";
import {
  clearLocalBookNotes,
  loadLocalWordNotes,
  mergeLocalNotesWithRemote,
  saveLocalWordNote,
} from "@/lib/local-word-notes";
import { enqueueOffline } from "@/lib/offline-queue";

export interface NoteRow { id: string; book: string; word: string; note: string; updatedAt: string; }
export interface BookNotesState {
  rows: Map<string, NoteRow>;
  status: "idle" | "loading" | "ready" | "guest" | "error";
  fetchedAt: number;
}

const NOTES_TTL_MS = 5 * 60 * 1000;
const NOTES_ROW_CAP = 1500;
export const NOTE_MAX_LEN = 500;

export function normalizeNoteWord(word: string): string {
  return (word ?? "").trim().replace(/\s+/g, " ").toLowerCase();
}

const notesCache = new Map<string, BookNotesState>();
let notesVersion = 0;
const notesListeners = new Set<() => void>();

function notifyNotes() { notesVersion += 1; notesListeners.forEach((l) => l()); }
export function subscribeNotes(cb: () => void) { notesListeners.add(cb); return () => { notesListeners.delete(cb); }; }
export function getNotesVersion() { return notesVersion; }
export function getCachedNotesState(bookId: string): BookNotesState | undefined { return notesCache.get(normalizeBookId(bookId)); }
export function openProfileLogin() { window.dispatchEvent(new CustomEvent("visionone:open-profile")); }

export function setCacheState(normBook: string, rows: Map<string, NoteRow>, status: BookNotesState["status"]) {
  notesCache.set(normBook, { rows, status, fetchedAt: Date.now() });
  notifyNotes();
}

export function readRowForWord(normBook: string, wordKey: string): NoteRow | undefined {
  const st = notesCache.get(normBook);
  return st ? st.rows.get(wordKey) : loadLocalWordNotes(normBook).get(wordKey);
}

export function upsertCachedNote(normBook: string, wordKey: string, row: NoteRow, status: BookNotesState["status"] = "ready") {
  const rows = new Map(notesCache.get(normBook)?.rows ?? []);
  rows.set(wordKey, { ...row, book: normBook, word: wordKey });
  setCacheState(normBook, rows, status);
}

export function saveGuestLocal(normBook: string, wordKey: string, note: string): true {
  upsertCachedNote(normBook, wordKey, saveLocalWordNote(normBook, wordKey, note), "guest");
  toast.success("یادداشت روی این دستگاه ذخیره شد ✓");
  return true;
}

async function syncMergedLocalNotes(normBook: string, toUpload: NoteRow[]) {
  let allSynced = true;
  for (const item of toUpload) {
    const body = { book: normBook, word: item.word, note: item.note };
    try {
      const res = await fetch("/api/notes", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (!res.ok) { allSynced = false; enqueueOffline({ url: "/api/notes", method: "PUT", body }); }
    } catch { allSynced = false; enqueueOffline({ url: "/api/notes", method: "PUT", body }); }
  }
  if (allSynced) clearLocalBookNotes(normBook);
}

async function fetchNotes(bookId: string) {
  const normBook = normalizeBookId(bookId);
  try {
    const res = await fetch(`/api/notes?book=${encodeURIComponent(normBook)}`, { cache: "no-store" });
    const json = (await res.json().catch(() => null)) as { notes?: NoteRow[] } | null;
    if (res.status === 401) { setCacheState(normBook, loadLocalWordNotes(normBook), "guest"); return; }
    if (!res.ok || !json) {
      setCacheState(normBook, loadLocalWordNotes(normBook), "error");
      toast.error("یادداشت‌ها بارگیری نشد — کمی بعد دوباره امتحان کن");
      return;
    }
    const remoteRows = new Map<string, NoteRow>();
    for (const r of Array.isArray(json.notes) ? json.notes : []) {
      if (remoteRows.size >= NOTES_ROW_CAP) break;
      if (r && typeof r.id === "string" && typeof r.word === "string" && typeof r.note === "string") {
        const key = normalizeNoteWord(r.word);
        if (key && !remoteRows.has(key)) remoteRows.set(key, { ...r, book: normBook, word: key });
      }
    }
    const localRows = loadLocalWordNotes(normBook);
    if (localRows.size > 0) {
      const { merged, toUpload } = mergeLocalNotesWithRemote(localRows, remoteRows, NOTE_MAX_LEN);
      setCacheState(normBook, merged, "ready");
      if (toUpload.length > 0) void syncMergedLocalNotes(normBook, toUpload);
      else clearLocalBookNotes(normBook);
      return;
    }
    setCacheState(normBook, remoteRows, "ready");
  } catch { setCacheState(normBook, loadLocalWordNotes(normBook), "error"); }
}

export function ensureNotes(bookId: string, authenticated: boolean) {
  if (!bookId || !bookId.trim()) return;
  const normBook = normalizeBookId(bookId);
  const st = notesCache.get(normBook);
  if (!authenticated) {
    if (!st || st.status !== "guest") setCacheState(normBook, loadLocalWordNotes(normBook), "guest");
    return;
  }
  if (st && (st.status === "ready" || st.status === "loading") && Date.now() - st.fetchedAt < NOTES_TTL_MS) return;
  setCacheState(normBook, st?.rows ?? new Map(), "loading");
  void fetchNotes(normBook);
}
