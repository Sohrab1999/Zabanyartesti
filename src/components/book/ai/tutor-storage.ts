export * from "./tutor-storage-types";
import {
  MAX_CHAT_HISTORY,
  MAX_PERSONA_HISTORY,
  MAX_STORY_ARCHIVE,
  MAX_TEACHER_ARCHIVE,
  TUTOR_TABS,
  type StoredChatMsg,
  type StoredErrorAnalysis,
  type StoredStoryEntry,
  type StoredTeacherEntry,
  type TutorTab,
} from "./tutor-storage-types";

const PREFIX = "visionone:tutor:v2";

export function tutorStorageKey(bookId: string | null | undefined, slot: string): string {
  const clean = (bookId ?? "").trim() || "default";
  return `${PREFIX}:${clean}:${slot}`;
}

function getStorage(): Storage | null {
  try {
    return typeof localStorage !== "undefined" ? localStorage : null;
  } catch {
    return null;
  }
}

function readJson<T>(key: string): T | null {
  const ls = getStorage();
  if (!ls) return null;
  try {
    const raw = ls.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): boolean {
  const ls = getStorage();
  if (!ls) return false;
  const payload = JSON.stringify(value);
  try {
    ls.setItem(key, payload);
    return true;
  } catch {
    try {
      ls.removeItem(key);
      ls.setItem(key, payload);
      return true;
    } catch {
      return false;
    }
  }
}

function removeKey(key: string): void {
  try { getStorage()?.removeItem(key); } catch { /* noop */ }
}

export function isTutorTab(v: unknown): v is TutorTab {
  return typeof v === "string" && (TUTOR_TABS as readonly string[]).includes(v);
}

export function readActiveTutorTab(bookId: string | null | undefined): TutorTab {
  const stored = readJson<unknown>(tutorStorageKey(bookId, "tab"));
  return isTutorTab(stored) ? stored : "chat";
}

export function writeActiveTutorTab(bookId: string | null | undefined, tab: TutorTab): boolean {
  return writeJson(tutorStorageKey(bookId, "tab"), tab);
}

export function resolveInitialTutorTab(bookId: string | null | undefined, hasSeed: boolean): TutorTab {
  return hasSeed ? "chat" : readActiveTutorTab(bookId);
}

function sanitizeMsgs(raw: unknown, limit: number): StoredChatMsg[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (m): m is StoredChatMsg =>
        typeof m === "object" &&
        m !== null &&
        ((m as StoredChatMsg).role === "user" || (m as StoredChatMsg).role === "assistant") &&
        typeof (m as StoredChatMsg).content === "string" &&
        (m as StoredChatMsg).content.trim().length > 0,
    )
    .slice(-limit);
}

export const readFreeChatHistory = (bookId: string | null | undefined): StoredChatMsg[] =>
  sanitizeMsgs(readJson(tutorStorageKey(bookId, "chat")), MAX_CHAT_HISTORY);
export const writeFreeChatHistory = (bookId: string | null | undefined, msgs: StoredChatMsg[]): boolean =>
  writeJson(tutorStorageKey(bookId, "chat"), sanitizeMsgs(msgs, MAX_CHAT_HISTORY));
export const clearFreeChatHistory = (bookId: string | null | undefined): void =>
  removeKey(tutorStorageKey(bookId, "chat"));

export const readPersonaHistory = (bookId: string | null | undefined, personaId: string): StoredChatMsg[] =>
  sanitizeMsgs(readJson(tutorStorageKey(bookId, `persona:${personaId}`)), MAX_PERSONA_HISTORY);
export const writePersonaHistory = (bookId: string | null | undefined, personaId: string, msgs: StoredChatMsg[]): boolean =>
  writeJson(tutorStorageKey(bookId, `persona:${personaId}`), sanitizeMsgs(msgs, MAX_PERSONA_HISTORY));
export const clearPersonaHistory = (bookId: string | null | undefined, personaId: string): void =>
  removeKey(tutorStorageKey(bookId, `persona:${personaId}`));

function appendCapped<T extends { id: string }>(key: string, entry: T, max: number): T[] {
  const raw = readJson<unknown>(key);
  const cur = Array.isArray(raw) ? (raw as T[]).filter((item) => item?.id !== entry.id) : [];
  const next = [entry, ...cur].slice(0, max);
  writeJson(key, next);
  return next;
}

export const readTeacherArchive = (bookId: string | null | undefined): StoredTeacherEntry[] => {
  const raw = readJson<unknown>(tutorStorageKey(bookId, "teacher-archive"));
  return Array.isArray(raw) ? (raw as StoredTeacherEntry[]).slice(0, MAX_TEACHER_ARCHIVE) : [];
};
export const appendTeacherArchive = (bookId: string | null | undefined, entry: StoredTeacherEntry): StoredTeacherEntry[] =>
  appendCapped(tutorStorageKey(bookId, "teacher-archive"), entry, MAX_TEACHER_ARCHIVE);
export const clearTeacherArchive = (bookId: string | null | undefined): void =>
  removeKey(tutorStorageKey(bookId, "teacher-archive"));

export const readStoryArchive = (bookId: string | null | undefined): StoredStoryEntry[] => {
  const raw = readJson<unknown>(tutorStorageKey(bookId, "story-archive"));
  return Array.isArray(raw) ? (raw as StoredStoryEntry[]).slice(0, MAX_STORY_ARCHIVE) : [];
};
export const appendStoryArchive = (bookId: string | null | undefined, entry: StoredStoryEntry): StoredStoryEntry[] =>
  appendCapped(tutorStorageKey(bookId, "story-archive"), entry, MAX_STORY_ARCHIVE);
export const clearStoryArchive = (bookId: string | null | undefined): void =>
  removeKey(tutorStorageKey(bookId, "story-archive"));

export function readLastErrorAnalysis(bookId: string | null | undefined): StoredErrorAnalysis | null {
  const raw = readJson<unknown>(tutorStorageKey(bookId, "error-analysis"));
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Partial<StoredErrorAnalysis>;
  return typeof o.pattern === "string" && typeof o.summary === "string" && Array.isArray(o.drill)
    ? (o as StoredErrorAnalysis)
    : null;
}
export const writeLastErrorAnalysis = (bookId: string | null | undefined, entry: StoredErrorAnalysis): boolean =>
  writeJson(tutorStorageKey(bookId, "error-analysis"), entry);
export const clearLastErrorAnalysis = (bookId: string | null | undefined): void =>
  removeKey(tutorStorageKey(bookId, "error-analysis"));
