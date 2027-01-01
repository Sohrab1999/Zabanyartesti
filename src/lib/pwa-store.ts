"use client";

import { useSyncExternalStore } from "react";
import { detectInstallPlatform, type InstallPlatform } from "@/components/book/shell/shell-nav-helpers";

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export interface PwaStateSnapshot {
  online: boolean;
  isStandalone: boolean;
  canPrompt: boolean;
  swReady: boolean;
  updateAvailable: boolean;
  platform: InstallPlatform;
  isInAppBrowser: boolean;
  cachedBooks: string[];
  cachingBookId: string | null;
}

const SERVER_SNAPSHOT: PwaStateSnapshot = {
  online: true, isStandalone: false, canPrompt: false, swReady: false,
  updateAvailable: false, platform: "desktop", isInAppBrowser: false,
  cachedBooks: [], cachingBookId: null,
};

let initialized = false;
let deferredPrompt: BeforeInstallPromptEvent | null = null;
let waitingWorker: ServiceWorker | null = null;
let snapshot: PwaStateSnapshot = SERVER_SNAPSHOT;
const listeners = new Set<() => void>();

export function detectPwaStandalone(
  win: Window | null = typeof window !== "undefined" ? window : null,
): boolean {
  if (!win) return false;
  const mq = typeof win.matchMedia === "function" && win.matchMedia("(display-mode: standalone)").matches;
  const ios = (win.navigator as (Navigator & { standalone?: boolean }) | undefined)?.standalone === true;
  return Boolean(mq || ios);
}

function sameList(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

function updateSnapshot(patch: Partial<PwaStateSnapshot>): void {
  const next: PwaStateSnapshot = { ...snapshot, ...patch };
  if (
    next.online === snapshot.online &&
    next.isStandalone === snapshot.isStandalone &&
    next.canPrompt === snapshot.canPrompt &&
    next.swReady === snapshot.swReady &&
    next.updateAvailable === snapshot.updateAvailable &&
    next.platform === snapshot.platform &&
    next.isInAppBrowser === snapshot.isInAppBrowser &&
    next.cachingBookId === snapshot.cachingBookId &&
    sameList(next.cachedBooks, snapshot.cachedBooks)
  ) return;
  snapshot = next;
  listeners.forEach((cb) => cb());
}

function initPwaStore(): void {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  const info = detectInstallPlatform(typeof navigator !== "undefined" ? navigator.userAgent : "");
  const swControlled = typeof navigator !== "undefined" && "serviceWorker" in navigator && Boolean(navigator.serviceWorker?.controller);
  snapshot = {
    online: typeof navigator !== "undefined" && typeof navigator.onLine === "boolean" ? navigator.onLine : true,
    isStandalone: detectPwaStandalone(window),
    canPrompt: Boolean(deferredPrompt),
    swReady: swControlled,
    updateAvailable: Boolean(waitingWorker),
    platform: info.platform,
    isInAppBrowser: info.isInAppBrowser,
    cachedBooks: snapshot.cachedBooks,
    cachingBookId: snapshot.cachingBookId,
  };
  window.addEventListener("online", () => updateSnapshot({ online: true }));
  window.addEventListener("offline", () => updateSnapshot({ online: false }));
  window.addEventListener("beforeinstallprompt", (event: Event) => {
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
    updateSnapshot({ canPrompt: true });
  });
  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    updateSnapshot({ canPrompt: false, isStandalone: true });
  });
  const mq = typeof window.matchMedia === "function" ? window.matchMedia("(display-mode: standalone)") : null;
  mq?.addEventListener?.("change", (e: MediaQueryListEvent) => updateSnapshot({ isStandalone: e.matches }));
}

export function setPwaSwReady(ready: boolean): void {
  initPwaStore();
  updateSnapshot({ swReady: ready });
}

export function setPwaUpdateAvailable(worker: ServiceWorker | null): void {
  initPwaStore();
  waitingWorker = worker;
  updateSnapshot({ updateAvailable: Boolean(worker) });
}

export function setPwaCachedBooks(bookIds: string[]): void {
  initPwaStore();
  updateSnapshot({ cachedBooks: [...new Set(bookIds)] });
}

export function setPwaCachingBookId(bookId: string | null): void {
  initPwaStore();
  updateSnapshot({ cachingBookId: bookId });
}

export async function triggerQuickInstall(): Promise<"accepted" | "dismissed" | "unavailable" | "error"> {
  initPwaStore();
  const evt = deferredPrompt;
  if (!evt) return "unavailable";
  try {
    await evt.prompt();
    const choice = await evt.userChoice;
    deferredPrompt = null;
    updateSnapshot(choice.outcome === "accepted" ? { canPrompt: false, isStandalone: true } : { canPrompt: false });
    return choice.outcome;
  } catch {
    deferredPrompt = null;
    updateSnapshot({ canPrompt: false });
    return "error";
  }
}

export function applySwUpdate(): boolean {
  if (!waitingWorker) return false;
  try {
    if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker.addEventListener("controllerchange", () => window.location.reload(), { once: true });
    }
    waitingWorker.postMessage({ type: "SKIP_WAITING" });
    waitingWorker = null;
    updateSnapshot({ updateAvailable: false });
    return true;
  } catch {
    return false;
  }
}

function subscribePwa(cb: () => void): () => void {
  initPwaStore();
  listeners.add(cb);
  return () => { listeners.delete(cb); };
}

export function getPwaStateSnapshot(): PwaStateSnapshot {
  initPwaStore();
  return snapshot;
}

export function usePwaState(): PwaStateSnapshot {
  return useSyncExternalStore(subscribePwa, getPwaStateSnapshot, () => SERVER_SNAPSHOT);
}

if (typeof window !== "undefined") initPwaStore();
