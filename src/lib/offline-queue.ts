"use client";

import { useSyncExternalStore } from "react";
import { toast } from "sonner";
import { recordGuestAttemptIdLocal } from "@/lib/guest-attempts-store";
import {
  OFFLINE_QUEUE_KEY, OFFLINE_QUEUE_FAILED_KEY, MAX_OFFLINE_QUEUE_ITEMS, MAX_OFFLINE_FAILED_ITEMS,
  classifyOfflineQueueStatus, coalesceOfflineQueue, describeFailureReasonFa, describeQueueItemFa,
  parseQueueStorage, parseFailedStorage, buildQueueSnapshot,
  type OfflineRequest, type QueueItem, type QueueFailureItem, type OfflineQueueSnapshot,
} from "./offline-queue-helpers";

export {
  OFFLINE_QUEUE_KEY, OFFLINE_QUEUE_FAILED_KEY, classifyOfflineQueueStatus, describeQueueItemFa,
  type OfflineRequest, type QueueItem, type QueueFailureItem, type OfflineQueueSnapshot,
};

const FLUSH_INTERVAL_MS = 90_000;
const SERVER_SNAPSHOT: OfflineQueueSnapshot = {
  online: true, pending: 0, syncing: false, lastSyncedAt: null, failedCount: 0, itemsSummary: [], failedSummary: [],
};

let items: QueueItem[] = [];
let failedItems: QueueFailureItem[] = [];
let online = true;
let initialized = false;
let flushing = false;
let lastSyncedAt: number | null = null;
let nextId = 1;
const listeners = new Set<() => void>();
let snapshot: OfflineQueueSnapshot = SERVER_SNAPSHOT;

function emit(): void {
  snapshot = buildQueueSnapshot({ online, syncing: flushing, lastSyncedAt, items, failedItems });
  listeners.forEach((l) => l());
}

function readStorage(): void {
  try {
    items = parseQueueStorage(localStorage.getItem(OFFLINE_QUEUE_KEY), MAX_OFFLINE_QUEUE_ITEMS);
    failedItems = parseFailedStorage(localStorage.getItem(OFFLINE_QUEUE_FAILED_KEY), MAX_OFFLINE_FAILED_ITEMS);
  } catch {
    items = [];
    failedItems = [];
  }
}

function persistList<T>(key: string, list: T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch {
    while (list.length > 0) {
      list.shift();
      try { localStorage.setItem(key, JSON.stringify(list)); return; } catch { /* trim */ }
    }
  }
}

function persist(): void {
  persistList(OFFLINE_QUEUE_KEY, items);
  persistList(OFFLINE_QUEUE_FAILED_KEY, failedItems);
}

export function enqueueOffline(req: OfflineRequest): void {
  if (typeof window === "undefined") return;
  initOfflineQueue();
  readStorage();
  if (!req.url || !req.url.startsWith("/")) return;
  const now = Date.now();
  items = coalesceOfflineQueue(items, req, now, `q${now}-${nextId++}`, MAX_OFFLINE_QUEUE_ITEMS);
  persist();
  emit();
}

export async function flushOfflineQueue(): Promise<{ sent: number; failed: number }> {
  if (typeof window === "undefined") return { sent: 0, failed: 0 };
  initOfflineQueue();
  readStorage();
  if (typeof navigator !== "undefined" && typeof navigator.onLine === "boolean") online = navigator.onLine;
  if (flushing || !items.length || !online) return { sent: 0, failed: 0 };
  flushing = true;
  emit();
  let sent = 0;
  let failed = 0;
  try {
    while (items.length) {
      const item = items[0];
      try {
        const res = await fetch(item.url, {
          method: item.method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(item.body ?? {}),
        });
        const outcome = classifyOfflineQueueStatus(res.status);
        if (outcome === "ok") {
          if (item.url === "/api/attempts" && item.method === "POST") {
            const data = (await res.json().catch(() => null)) as { id?: string } | null;
            if (data?.id) recordGuestAttemptIdLocal(data.id);
          }
          items.shift();
          sent++;
        } else if (outcome === "drop") {
          items.shift();
          failed++;
          failedItems.push({ ...item, status: res.status, failedAt: Date.now(), reason: describeFailureReasonFa(res.status) });
          if (failedItems.length > MAX_OFFLINE_FAILED_ITEMS) failedItems = failedItems.slice(-MAX_OFFLINE_FAILED_ITEMS);
        } else {
          break;
        }
      } catch {
        break;
      }
      persist();
      emit();
    }
  } finally {
    flushing = false;
  }
  if (sent > 0) {
    lastSyncedAt = Date.now();
    toast.success(`${sent.toLocaleString("fa-IR")} مورد آفلاین همگام شد ✓`);
    window.dispatchEvent(new CustomEvent("visionone:attempt-saved"));
    window.dispatchEvent(new Event("visionone:game-data"));
  }
  emit();
  return { sent, failed };
}

export async function retryFailedOfflineItems(): Promise<{ sent: number; failed: number }> {
  if (typeof window === "undefined") return { sent: 0, failed: 0 };
  initOfflineQueue();
  readStorage();
  if (!failedItems.length) return { sent: 0, failed: 0 };
  const toRetry = [...failedItems];
  failedItems = [];
  for (const item of toRetry) {
    items = coalesceOfflineQueue(items, item, Date.now(), item.id, MAX_OFFLINE_QUEUE_ITEMS);
  }
  persist();
  emit();
  return flushOfflineQueue();
}

export function clearFailedOfflineItems(): void {
  if (typeof window === "undefined") return;
  initOfflineQueue();
  readStorage();
  failedItems = [];
  persist();
  emit();
}

export function useOfflineQueueStatus(): OfflineQueueSnapshot {
  return useSyncExternalStore(subscribeStatus, () => snapshot, () => SERVER_SNAPSHOT);
}

function subscribeStatus(cb: () => void): () => void {
  initOfflineQueue();
  listeners.add(cb);
  return () => { listeners.delete(cb); };
}

function initOfflineQueue(): void {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  online = typeof navigator !== "undefined" && typeof navigator.onLine === "boolean" ? navigator.onLine : true;
  readStorage();
  snapshot = buildQueueSnapshot({ online, syncing: flushing, lastSyncedAt, items, failedItems });
  window.addEventListener("online", () => { online = true; emit(); void flushOfflineQueue(); });
  window.addEventListener("offline", () => { online = false; emit(); });
  window.addEventListener("storage", (e?: StorageEvent) => {
    if (e && e.key !== null && e.key !== OFFLINE_QUEUE_KEY && e.key !== OFFLINE_QUEUE_FAILED_KEY) return;
    readStorage();
    emit();
  });
  const flushTimer = setInterval(() => {
    if (items.length > 0 && online && typeof document !== "undefined" && document.visibilityState !== "hidden") {
      void flushOfflineQueue();
    }
  }, FLUSH_INTERVAL_MS);
  (flushTimer as unknown as { unref?: () => void }).unref?.();
}

if (typeof window !== "undefined") initOfflineQueue();
