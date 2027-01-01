import { isAdventureProgressKey, mergeAdventureProgressObjects } from "./adventure-progress-merge";
import { isGameBestKey, isGamePlaysKey, mergeGameBestObjects, mergeGamePlaysObjects } from "./game-records-merge";
import { isSpeakingPrefsKey, mergeSpeakingPrefsObjects } from "./speaking-prefs-merge";
import { OFFLINE_QUEUE_KEY } from "./offline-queue";
import { mergeStates, sanitize, type SrsState } from "./srs-engine";

export { isAdventureProgressKey, mergeAdventureProgressObjects, isGameBestKey, isGamePlaysKey, mergeGameBestObjects, mergeGamePlaysObjects, isSpeakingPrefsKey, mergeSpeakingPrefsObjects };
export const SYNC_PREFIX = "visionone:";

export const DEVICE_KEYS = new Set([
  "visionone:active-book",
  "visionone:theme",
  "visionone:upsell",
  "visionone:whats-new-seen",
  OFFLINE_QUEUE_KEY,
]);

export function isNotesKey(key: string): boolean {
  return key.startsWith("visionone:notes") || key.endsWith(":notes");
}
export function isSrsKey(key: string): boolean {
  return key.startsWith("visionone:srs") || key.endsWith(":srs");
}
export function isMistakesKey(key: string): boolean {
  return key.startsWith("visionone:mistakes") || key.endsWith(":mistakes");
}

export function isUnionArrayKey(key: string): boolean {
  return (
    key.startsWith("visionone:learned") ||
    key.endsWith(":learned") ||
    key.startsWith("visionone:starred") ||
    key.endsWith(":starred") ||
    isMistakesKey(key) ||
    isNotesKey(key) ||
    key.startsWith("visionone:badges") ||
    key === "visionone:teacher-classes" ||
    key === "visionone:guest-attempt-ids"
  );
}

function isPlainRecord(v: unknown): v is Record<string, unknown> {
  return Boolean(v) && typeof v === "object" && !Array.isArray(v);
}

export function tryParseJsonArray(raw: string | null | undefined): unknown[] | null {
  if (!raw || typeof raw !== "string" || !raw.trim().startsWith("[")) return null;
  try {
    const parsed = JSON.parse(raw.trim());
    return Array.isArray(parsed) ? parsed : null;
  } catch { return null; }
}

export function tryParseJsonObject(raw: string | null | undefined): Record<string, unknown> | null {
  if (!raw || typeof raw !== "string" || !raw.trim().startsWith("{")) return null;
  try {
    const parsed = JSON.parse(raw.trim());
    return isPlainRecord(parsed) ? parsed : null;
  } catch { return null; }
}

function toTimestampMs(val: unknown): number {
  if (typeof val === "number" && Number.isFinite(val)) return val;
  if (typeof val === "string" && val.trim().length > 0) {
    const asNum = Number(val);
    if (Number.isFinite(asNum)) return asNum;
    const parsed = Date.parse(val);
    if (Number.isFinite(parsed)) return parsed;
  }
  return -1;
}

function pickNewerTimestamp<T>(a: T, b: T): T {
  return toTimestampMs(b) >= toTimestampMs(a) ? b : a;
}

function itemIdentityKey(item: unknown): string {
  if (typeof item === "string") return `s:${item.trim()}`;
  if (typeof item === "number" || typeof item === "boolean") return `p:${String(item)}`;
  if (isPlainRecord(item)) {
    if (typeof item.id === "string" && item.id) return `id:${item.id}`;
    if (typeof item.code === "string" && item.code) return `code:${item.code}`;
    if (typeof item.word === "string" && item.word) {
      const book = typeof item.bookId === "string" ? item.bookId : "";
      return `w:${book}:${item.word.toLowerCase()}`;
    }
    try {
      return `j:${JSON.stringify(item)}`;
    } catch {
      return `o:${String(item)}`;
    }
  }
  return `u:${String(item)}`;
}

function mergeObjectRecords(
  baseObj: Record<string, unknown>,
  incObj: Record<string, unknown>,
): Record<string, unknown> {
  const merged: Record<string, unknown> = { ...baseObj, ...incObj };
  if (typeof baseObj.count === "number" || typeof incObj.count === "number") {
    merged.count = Math.max(
      typeof baseObj.count === "number" ? baseObj.count : 0,
      typeof incObj.count === "number" ? incObj.count : 0,
    );
  }
  if ("lastAt" in baseObj || "lastAt" in incObj) merged.lastAt = pickNewerTimestamp(baseObj.lastAt, incObj.lastAt);
  if ("at" in baseObj || "at" in incObj) merged.at = pickNewerTimestamp(baseObj.at, incObj.at);
  return merged;
}

export function unionMergeArrays(baseArr: unknown[], incomingArr: unknown[]): unknown[] {
  const indexById = new Map<string, number>();
  const result: unknown[] = [];
  for (const item of [...baseArr, ...incomingArr]) {
    if (typeof item === "string" && item.trim().length === 0) continue;
    const normalized = typeof item === "string" ? item.trim() : item;
    const id = itemIdentityKey(normalized);
    const existingIdx = indexById.get(id);
    if (existingIdx !== undefined) {
      const prev = result[existingIdx];
      if (isPlainRecord(prev) && isPlainRecord(normalized)) {
        result[existingIdx] = mergeObjectRecords(prev, normalized);
      }
      continue;
    }
    indexById.set(id, result.length);
    result.push(normalized);
  }
  return result;
}

export function mergeNotesObjects(
  serverObj: Record<string, unknown>,
  localObj: Record<string, unknown>,
): Record<string, unknown> {
  const result: Record<string, unknown> = { ...serverObj };
  for (const [k, lVal] of Object.entries(localObj)) {
    if (!(k in result)) {
      result[k] = lVal;
      continue;
    }
    const sVal = result[k];
    if (typeof sVal === "string" && typeof lVal === "string") {
      if ((!sVal.trim() && lVal.trim()) || (sVal.trim() && lVal.trim() && lVal.trim().length > sVal.trim().length)) {
        result[k] = lVal;
      }
    } else if (isPlainRecord(sVal) && isPlainRecord(lVal)) {
      if (toTimestampMs(lVal.updatedAt ?? lVal.at) >= toTimestampMs(sVal.updatedAt ?? sVal.at)) {
        result[k] = { ...sVal, ...lVal };
      }
    }
  }
  return result;
}

export function mergeSrsObjects(
  serverObj: Record<string, unknown>,
  localObj: Record<string, unknown>,
): Record<string, SrsState> {
  const out: Record<string, SrsState> = {};
  for (const k of new Set([...Object.keys(serverObj), ...Object.keys(localObj)])) {
    const sCard = isPlainRecord(serverObj[k]) ? sanitize(serverObj[k] as Partial<SrsState>) : undefined;
    const lCard = isPlainRecord(localObj[k]) ? sanitize(localObj[k] as Partial<SrsState>) : undefined;
    const merged = mergeStates(sCard, lCard);
    if (merged) out[k] = merged;
  }
  return out;
}

export function mergeProgressValue(key: string, serverVal: string, localVal: string | null): string {
  if (localVal === null || localVal === serverVal) return serverVal;
  const lArr = tryParseJsonArray(localVal);
  const sArr = tryParseJsonArray(serverVal);
  if (lArr && sArr) return JSON.stringify(unionMergeArrays(sArr, lArr));
  if (lArr && !sArr) return localVal;
  if (sArr && !lArr) return serverVal;

  if (isNotesKey(key) || isSrsKey(key) || isGamePlaysKey(key) || isGameBestKey(key) || isSpeakingPrefsKey(key) || isAdventureProgressKey(key)) {
    const sObj = tryParseJsonObject(serverVal), lObj = tryParseJsonObject(localVal);
    if (sObj && lObj) {
      if (isSrsKey(key)) return JSON.stringify(mergeSrsObjects(sObj, lObj));
      if (isGamePlaysKey(key)) return JSON.stringify(mergeGamePlaysObjects(sObj, lObj));
      if (isGameBestKey(key)) return JSON.stringify(mergeGameBestObjects(sObj, lObj));
      if (isSpeakingPrefsKey(key)) return JSON.stringify(mergeSpeakingPrefsObjects(sObj, lObj));
      if (isAdventureProgressKey(key)) return JSON.stringify(mergeAdventureProgressObjects(sObj, lObj));
      return JSON.stringify(mergeNotesObjects(sObj, lObj));
    }
    if (lObj && !sObj) return localVal;
    if (sObj && !lObj) return serverVal;
  }
  const lNum = Number(localVal), sNum = Number(serverVal);
  if (Number.isFinite(lNum) && Number.isFinite(sNum) && `${lNum}` === localVal.trim() && `${sNum}` === serverVal.trim()) {
    return String(Math.max(lNum, sNum));
  }
  return serverVal;
}
