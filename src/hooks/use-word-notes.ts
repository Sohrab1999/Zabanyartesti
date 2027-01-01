"use client";

import { useState, useSyncExternalStore } from "react";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { normalizeBookId } from "@/app/api/_lib/book";
import { deleteLocalWordNote, loadLocalWordNotes } from "@/lib/local-word-notes";
import { enqueueOffline } from "@/lib/offline-queue";
import {
  getCachedNotesState,
  getNotesVersion,
  NOTE_MAX_LEN,
  normalizeNoteWord,
  readRowForWord,
  saveGuestLocal,
  setCacheState,
  subscribeNotes,
  upsertCachedNote,
  type NoteRow,
} from "./word-notes-store";

export { useWordMemoryImage } from "./use-word-memory-image";
export {
  ensureNotes,
  getCachedNotesState,
  getNotesVersion,
  NOTE_MAX_LEN,
  normalizeNoteWord,
  openProfileLogin,
  subscribeNotes,
  type BookNotesState,
  type NoteRow,
} from "./word-notes-store";

export async function persistWordNote(
  bookId: string, word: string, rawNote: string, existingId?: string, opts?: { guest?: boolean },
): Promise<boolean> {
  const normBook = normalizeBookId(bookId);
  const wordKey = normalizeNoteWord(word);
  const note = rawNote.trim().slice(0, NOTE_MAX_LEN);
  if (!note || !wordKey) { toast.error("یادداشت خالی است — چیزی بنویس تا ذخیره شود"); return false; }
  if (opts?.guest) return saveGuestLocal(normBook, wordKey, note);

  const body = { book: normBook, word: wordKey, note };
  const optimistic: NoteRow = { id: existingId ?? `local-${normBook}-${wordKey}`, book: normBook, word: wordKey, note, updatedAt: new Date().toISOString() };
  const queueOfflineSave = () => {
    enqueueOffline({ url: "/api/notes", method: "PUT", body });
    upsertCachedNote(normBook, wordKey, optimistic, "ready");
    toast.success("یادداشت در صف آفلاین ذخیره شد ✓");
    return true;
  };
  try {
    const res = await fetch("/api/notes", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const json = (await res.json().catch(() => null)) as { note?: NoteRow; error?: string } | null;
    if (res.status === 401) return saveGuestLocal(normBook, wordKey, note);
    if (res.status >= 500) return queueOfflineSave();
    if (!res.ok || !json?.note) { toast.error(json?.error ?? "ذخیرهٔ یادداشت نشد — دوباره تلاش کن"); return false; }
    upsertCachedNote(normBook, wordKey, json.note, "ready");
    toast.success("یادداشت ذخیره شد ✓");
    return true;
  } catch { return queueOfflineSave(); }
}

export function useWordNoteRow(bookId: string | null | undefined, word: string): NoteRow | undefined {
  useSyncExternalStore(subscribeNotes, getNotesVersion, getNotesVersion);
  if (!bookId || !word.trim()) return undefined;
  return readRowForWord(normalizeBookId(bookId), normalizeNoteWord(word));
}

export function useBookNotesMap(bookId: string | null | undefined): ReadonlyMap<string, NoteRow> {
  useSyncExternalStore(subscribeNotes, getNotesVersion, getNotesVersion);
  if (!bookId) return new Map();
  const normBook = normalizeBookId(bookId);
  return getCachedNotesState(normBook)?.rows ?? loadLocalWordNotes(normBook);
}

export function useWordNotes(bookId: string, word: string) {
  const { status: sessionStatus } = useSession();
  useSyncExternalStore(subscribeNotes, getNotesVersion, getNotesVersion);
  const normBook = normalizeBookId(bookId);
  const wordKey = normalizeNoteWord(word);
  const state = getCachedNotesState(normBook);
  const row = readRowForWord(normBook, wordKey);
  const [draft, setDraft] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const value = (draft ?? row?.note ?? "").slice(0, NOTE_MAX_LEN);
  const guest = sessionStatus !== "authenticated" || state?.status === "guest";

  async function saveNote() {
    setBusy(true);
    try { if (await persistWordNote(normBook, wordKey, value, row?.id, { guest })) setDraft(null); } finally { setBusy(false); }
  }

  async function removeNote() {
    if (!row || busy) return;
    setBusy(true);
    try {
      const dropLocal = () => {
        deleteLocalWordNote(normBook, wordKey);
        const rows = new Map(state?.rows ?? loadLocalWordNotes(normBook));
        rows.delete(wordKey);
        setCacheState(normBook, rows, "guest");
        setDraft(null);
      };
      if (guest) { dropLocal(); toast.success("یادداشت حذف شد"); return; }
      const res = await fetch(`/api/notes?id=${encodeURIComponent(row.id)}`, { method: "DELETE" });
      if (res.status === 401) { dropLocal(); return; }
      if (!res.ok) { toast.error("حذف یادداشت نشد — دوباره تلاش کن"); return; }
      const st = getCachedNotesState(normBook);
      if (st) { const rows = new Map(st.rows); rows.delete(wordKey); setCacheState(normBook, rows, st.status); }
      setDraft(null);
      toast.success("یادداشت حذف شد");
    } catch { toast.error("خطا در ارتباط با سرور — اتصال اینترنتت را بررسی کن"); } finally { setBusy(false); }
  }

  return { state, row, value, setDraft, busy, guest, saveNote, removeNote };
}
