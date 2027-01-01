"use client";

/**
 * موتور همگام‌سازی حساب (فاز ۱) — پیشرفت کاربر بین دستگاه‌ها.
 * منطق ادغام مجموعه‌ای (`Union Merge`) در `account-sync-merge.ts` تفکیک شده است.
 */

import {
  DEVICE_KEYS,
  mergeProgressValue,
  SYNC_PREFIX,
} from "./account-sync-merge";
import { enqueueOffline, OFFLINE_QUEUE_KEY } from "./offline-queue";

const PUSH_DEBOUNCE_MS = 2500;
const MAX_KEYS = 3000;

let merging = false;
let syncAuthed = false;
let pushTimer: ReturnType<typeof setTimeout> | null = null;
let lastSyncAt: number | null = null;
const syncListeners = new Set<() => void>();

export function setSyncAuthed(authed: boolean): void {
  syncAuthed = authed;
  if (!authed && pushTimer) {
    clearTimeout(pushTimer);
    pushTimer = null;
  }
}

function collect(): Record<string, string> {
  const data: Record<string, string> = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith(SYNC_PREFIX)) continue;
      if (key === OFFLINE_QUEUE_KEY) continue;
      const value = localStorage.getItem(key);
      if (value && value.length <= 512 * 1024) data[key] = value;
    }
  } catch {
    /* noop */
  }
  return data;
}

function notify() {
  lastSyncAt = Date.now();
  syncListeners.forEach((l) => l());
}

/** ارسال اسنپ‌شات کامل به سرور */
export async function pushSnapshot(): Promise<boolean> {
  if (merging || !syncAuthed) return false;
  const data = collect();
  if (Object.keys(data).length > MAX_KEYS) return false;
  const payload = { data };
  try {
    const res = await fetch("/api/progress", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      notify();
      return true;
    }
    if (res.status >= 500 || res.status === 429 || res.status === 408) {
      enqueueOffline({ url: "/api/progress", method: "PUT", body: payload });
    }
    return false;
  } catch {
    enqueueOffline({ url: "/api/progress", method: "PUT", body: payload });
    return false;
  }
}

/** ادغام اسنپ‌شات سرور در localStorage با پشتیبانی از Union Merge برای آرایه‌ها */
export function mergeServerIntoLocal(server: Record<string, string>): number {
  let applied = 0;
  try {
    for (const [key, sVal] of Object.entries(server)) {
      if (!key.startsWith(SYNC_PREFIX)) continue;
      if (DEVICE_KEYS.has(key)) continue;
      const lVal = localStorage.getItem(key);
      if (lVal === sVal) continue;

      const winner = mergeProgressValue(key, sVal, lVal);
      if (winner !== lVal) {
        localStorage.setItem(key, winner);
        applied++;
      }
    }
    if (applied > 0 && typeof window !== "undefined") {
      try {
        window.dispatchEvent(new CustomEvent("visionone:game-data"));
      } catch {
        /* noop */
      }
    }
  } catch {
    /* noop */
  }
  return applied;
}

/** ورود: کشیدن → ادغام مجموعه‌ای → پس‌دادن اجتماع به سرور */
export async function pullMergePush(): Promise<number> {
  merging = true;
  let changed = 0;
  try {
    const res = await fetch("/api/progress", { cache: "no-store" });
    if (!res.ok) return 0;
    const json = (await res.json().catch(() => null)) as { data?: Record<string, string> } | null;
    const server = json?.data ?? {};
    changed = mergeServerIntoLocal(server);
    try {
      window.dispatchEvent(new Event("storage"));
      window.dispatchEvent(new CustomEvent("visionone:game-data"));
    } catch {
      /* noop */
    }
  } finally {
    merging = false;
  }
  await pushSnapshot();
  return changed;
}

/** نصب پچ دیده‌بانی نوشتن‌ها — یک‌بار در عمر صفحه */
export function installSyncWatcher(): void {
  if ((window as unknown as { __v1SyncWatcher?: boolean }).__v1SyncWatcher) return;
  (window as unknown as { __v1SyncWatcher?: boolean }).__v1SyncWatcher = true;

  const origSet = Storage.prototype.setItem;
  const origRemove = Storage.prototype.removeItem;

  const schedule = () => {
    if (pushTimer) clearTimeout(pushTimer);
    pushTimer = setTimeout(() => {
      pushTimer = null;
      void pushSnapshot();
    }, PUSH_DEBOUNCE_MS);
  };

  Storage.prototype.setItem = function (key: string, value: string) {
    origSet.call(this, key, value);
    if (typeof key === "string" && key.startsWith(SYNC_PREFIX) && !DEVICE_KEYS.has(key)) schedule();
  };
  Storage.prototype.removeItem = function (key: string) {
    origRemove.call(this, key);
    if (typeof key === "string" && key.startsWith(SYNC_PREFIX) && !DEVICE_KEYS.has(key)) schedule();
  };
}

export function getLastSyncAt(): number | null {
  return lastSyncAt;
}

export function subscribeSync(cb: () => void): () => void {
  syncListeners.add(cb);
  return () => {
    syncListeners.delete(cb);
  };
}
