"use client";

import { useSyncExternalStore } from "react";

const DOCK_KEY = "visionone:lookup-docked";
const DOCK_EVENT = "visionone:lookup-dock-changed";

let cachedDocked: boolean | undefined;

function readDocked(): boolean {
  if (typeof window === "undefined") return false;
  if (cachedDocked === undefined) {
    try {
      cachedDocked = localStorage.getItem(DOCK_KEY) === "1";
    } catch {
      cachedDocked = false;
    }
  }
  return cachedDocked;
}

function subscribeDocked(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key !== null && e.key !== DOCK_KEY) return;
    cachedDocked = undefined;
    cb();
  };
  window.addEventListener(DOCK_EVENT, cb);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(DOCK_EVENT, cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function getLookupDocked(): boolean {
  return cachedDocked ?? readDocked();
}

export function setLookupDocked(next: boolean): void {
  cachedDocked = next;
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(DOCK_KEY, next ? "1" : "0");
  } catch { /* noop */ }
  window.dispatchEvent(new Event(DOCK_EVENT));
}

export function toggleLookupDocked(): void {
  setLookupDocked(!getLookupDocked());
}

/** ترجیح ذخیره‌شدهٔ کاربر برای پین کردن پاپ‌آپ دیکشنری کنار متن در دسکتاپ */
export function useLookupDocked(): boolean {
  return useSyncExternalStore(subscribeDocked, readDocked, () => false);
}
