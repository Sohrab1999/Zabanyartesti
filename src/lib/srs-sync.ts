"use client";

import type { BookId } from "@/data/books/types";
import { normalizeBookId } from "../app/api/_lib/book";
import { mergeStates, type SrsState } from "./srs-engine";
import { enqueueOffline } from "./offline-queue";
import {
  readBookSrs,
  rowToState,
  SRS_BOOK_IDS,
  stateToRow,
  writeBookSrs,
  type SrsRow,
} from "./srs-sync-storage";

const PUSH_DEBOUNCE_MS = 2500;
export const MAX_CARDS_PER_BOOK = 6000;

export function todayKey(now: number = Date.now()): string {
  const d = new Date(now);
  const m = `${d.getMonth() + 1}`.padStart(2, "0");
  const day = `${d.getDate()}`.padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

let authed = false;
let captured: Map<string, Record<string, SrsState>> | null = null;
let dirty = new Set<string>();
let pushTimer: ReturnType<typeof setTimeout> | null = null;
let pullInFlight: Promise<number> | null = null;

export function captureSrsLocal(): void {
  captured = new Map();
  for (const id of SRS_BOOK_IDS) captured.set(id, readBookSrs(id));
}

async function runPullMergePush(): Promise<number> {
  if (!authed) return 0;
  let changed = 0;
  try {
    const res = await fetch("/api/srs", { cache: "no-store" });
    if (!res.ok) return 0;
    const json = (await res.json().catch(() => null)) as { states?: SrsRow[] } | null;
    const rows = json?.states ?? [];

    const serverByBook = new Map<string, Record<string, SrsState>>();
    for (const row of rows) {
      const normBook = normalizeBookId(row.book);
      const normKey = typeof row.cardKey === "string" ? row.cardKey.trim().replace(/\s+/g, " ") : "";
      if (!SRS_BOOK_IDS.includes(normBook) || !normKey) continue;
      const st = rowToState(row);
      if (!st) continue;
      const bucket = serverByBook.get(normBook) ?? {};
      const merged = mergeStates(bucket[normKey], st);
      if (merged) bucket[normKey] = merged;
      serverByBook.set(normBook, bucket);
    }

    const mergedAll = new Map<string, Record<string, SrsState>>();
    for (const bookId of SRS_BOOK_IDS) {
      const current = readBookSrs(bookId);
      const before = captured?.get(bookId) ?? {};
      const server = serverByBook.get(bookId) ?? {};
      const keys = new Set([...Object.keys(current), ...Object.keys(before), ...Object.keys(server)]);
      const merged: Record<string, SrsState> = { ...current };
      for (const key of keys) {
        const winner = mergeStates(mergeStates(before[key], current[key]), server[key]);
        if (!winner) continue;
        if (JSON.stringify(winner) !== JSON.stringify(current[key])) {
          merged[key] = winner;
          changed++;
        }
      }
      mergedAll.set(bookId, merged);
    }

    if (changed > 0) {
      for (const [bookId, data] of mergedAll) writeBookSrs(bookId, data);
      try {
        window.dispatchEvent(new Event("storage"));
        window.dispatchEvent(new CustomEvent("visionone:game-data"));
      } catch { /* noop */ }
    }
    await pushAllBooks(mergedAll.size ? mergedAll : undefined);
  } catch { /* keep local */ } finally { captured = null; }
  return changed;
}

export async function srsPullMergePush(): Promise<number> {
  if (!authed) return 0;
  if (pullInFlight) return pullInFlight;
  pullInFlight = runPullMergePush().finally(() => {
    pullInFlight = null;
  });
  return pullInFlight;
}

export async function pushStates(rows: SrsRow[]): Promise<boolean> {
  const payload = { states: rows };
  try {
    const res = await fetch("/api/srs", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.status === 401) { authed = false; return false; }
    if (res.status >= 500 || res.status === 429 || res.status === 408) {
      enqueueOffline({ url: "/api/srs", method: "PUT", body: payload });
      return false;
    }
    return res.ok;
  } catch {
    enqueueOffline({ url: "/api/srs", method: "PUT", body: payload });
    return false;
  }
}

async function pushAllBooks(only?: Map<string, Record<string, SrsState>>): Promise<boolean> {
  if (!authed) return false;
  let ok = true;
  for (const bookId of SRS_BOOK_IDS) {
    const data = only?.get(bookId) ?? readBookSrs(bookId);
    const keys = Object.keys(data);
    if (!keys.length) continue;
    const rows = keys.slice(0, MAX_CARDS_PER_BOOK).map((k) => stateToRow(bookId, k, data[k]));
    if (!(await pushStates(rows))) ok = false;
  }
  return ok;
}

function schedulePush() {
  if (pushTimer) return;
  pushTimer = setTimeout(async () => {
    pushTimer = null;
    if (!authed || dirty.size === 0) return;
    const books = [...dirty];
    dirty = new Set();
    for (const bookId of books) {
      const data = readBookSrs(bookId);
      const keys = Object.keys(data);
      if (!keys.length) continue;
      await pushStates(keys.slice(0, MAX_CARDS_PER_BOOK).map((k) => stateToRow(bookId, k, data[k])));
    }
  }, PUSH_DEBOUNCE_MS);
}

export function notifySrsChanged(bookId: BookId | string): void {
  if (!authed) return;
  dirty.add(String(bookId));
  schedulePush();
}

export function setSrsAuthed(value: boolean): void {
  authed = value;
  if (!value) {
    dirty = new Set();
    captured = null;
    pullInFlight = null;
    if (pushTimer) { clearTimeout(pushTimer); pushTimer = null; }
  }
}

export function isSrsAuthed(): boolean { return authed; }
