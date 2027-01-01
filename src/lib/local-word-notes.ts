/** ذخیره‌سازی محلی یادداشت‌های واژگان مهمان و ادغام ایمن پس از ورود (≤ ۱۲۵ خط). */

export const LOCAL_WORD_NOTES_KEY = "visionone:local-word-notes:v1";

export interface LocalWordNoteRow {
  id: string;
  book: string;
  word: string;
  note: string;
  updatedAt: string;
}

type StoredPayload = Record<string, Record<string, LocalWordNoteRow>>;

const normKey = (v: string) => (v ?? "").trim().replace(/\s+/g, " ").toLowerCase();

function getStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try { return window.localStorage ?? null; } catch { return null; }
}

function readAll(): StoredPayload {
  const storage = getStorage();
  if (!storage) return {};
  try {
    const raw = storage.getItem(LOCAL_WORD_NOTES_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : null;
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as StoredPayload) : {};
  } catch { return {}; }
}

function writeAll(payload: StoredPayload): void {
  const storage = getStorage();
  if (!storage) return;
  try { storage.setItem(LOCAL_WORD_NOTES_KEY, JSON.stringify(payload)); } catch { /* quota */ }
}

export function loadLocalWordNotes(bookId: string): Map<string, LocalWordNoteRow> {
  const map = new Map<string, LocalWordNoteRow>();
  const book = normKey(bookId);
  const bucket = book ? readAll()[book] : undefined;
  if (!bucket || typeof bucket !== "object") return map;
  for (const [k, row] of Object.entries(bucket)) {
    if (row && typeof row.note === "string" && row.note.trim()) {
      const wordKey = normKey(row.word || k);
      if (wordKey) map.set(wordKey, { ...row, book, word: wordKey });
    }
  }
  return map;
}

export function saveLocalWordNote(bookId: string, word: string, note: string): LocalWordNoteRow {
  const book = normKey(bookId);
  const wordKey = normKey(word);
  const row: LocalWordNoteRow = {
    id: `local-${book}-${wordKey}`,
    book,
    word: wordKey,
    note: note.trim(),
    updatedAt: new Date().toISOString(),
  };
  const all = readAll();
  writeAll({ ...all, [book]: { ...(all[book] ?? {}), [wordKey]: row } });
  return row;
}

export function deleteLocalWordNote(bookId: string, word: string): void {
  const book = normKey(bookId);
  const wordKey = normKey(word);
  const all = readAll();
  const bucket = all[book];
  if (!bucket || !(wordKey in bucket)) return;
  const nextBucket = { ...bucket };
  delete nextBucket[wordKey];
  const nextAll = { ...all };
  if (Object.keys(nextBucket).length === 0) delete nextAll[book];
  else nextAll[book] = nextBucket;
  writeAll(nextAll);
}

export function clearLocalBookNotes(bookId: string): void {
  const book = normKey(bookId);
  const all = readAll();
  if (!(book in all)) return;
  const nextAll = { ...all };
  delete nextAll[book];
  writeAll(nextAll);
}

export function mergeLocalNotesWithRemote<T extends LocalWordNoteRow>(
  localRows: Map<string, T>,
  remoteRows: Map<string, T>,
  maxLen = 500,
): { merged: Map<string, T>; toUpload: T[] } {
  const merged = new Map<string, T>(remoteRows);
  const toUpload: T[] = [];
  for (const [wordKey, local] of localRows.entries()) {
    const remote = merged.get(wordKey);
    if (!remote) { merged.set(wordKey, local); toUpload.push(local); continue; }
    const lText = local.note.trim();
    const rText = remote.note.trim();
    if (!lText || rText.toLowerCase().includes(lText.toLowerCase())) continue;
    const updated = { ...remote, note: `${rText}\n${lText}`.slice(0, maxLen), updatedAt: new Date().toISOString() } as T;
    merged.set(wordKey, updated);
    toUpload.push(updated);
  }
  return { merged, toUpload };
}

export function formatSavedSentenceNote(
  existingNote: string,
  sentence: string,
  maxLen = 500,
): { alreadySaved: boolean; nextNote: string } {
  const clean = sentence.trim().replace(/\s+/g, " ");
  const norm = (s: string) => s.toLowerCase().replace(/[.!?؟]+$/g, "").replace(/\s+/g, " ").trim();
  const base = existingNote.trim();
  if (!clean || (base && base.toLowerCase().includes(norm(clean)))) {
    return { alreadySaved: true, nextNote: base };
  }
  const line = `جملهٔ من: «${clean}»`;
  return { alreadySaved: false, nextNote: (base ? `${base}\n${line}` : line).slice(0, maxLen) };
}
