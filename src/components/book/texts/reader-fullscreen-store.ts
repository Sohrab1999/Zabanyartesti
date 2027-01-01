"use client";

import { useEffect, useSyncExternalStore } from "react";

let isFullscreenState = false;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

export function subscribeReaderFullscreen(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getReaderFullscreen(): boolean {
  return isFullscreenState;
}

export function setReaderFullscreen(next: boolean): void {
  if (isFullscreenState === next) return;
  isFullscreenState = next;
  if (typeof document !== "undefined") {
    if (next) {
      document.documentElement.dataset.readerFullscreen = "true";
    } else {
      delete document.documentElement.dataset.readerFullscreen;
    }
  }
  emit();
}

export function toggleReaderFullscreen(): void {
  setReaderFullscreen(!isFullscreenState);
}

export function useReaderFullscreen(): boolean {
  return useSyncExternalStore(
    subscribeReaderFullscreen,
    getReaderFullscreen,
    () => false,
  );
}

/**
 * Automatically exits reader fullscreen on Escape (unless a dialog/drawer/popover is open)
 * and restores app chrome when the reader unmounts.
 */
export function useReaderFullscreenLifecycle(active: boolean): void {
  useEffect(() => {
    if (!active) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (typeof document !== "undefined" && document.querySelector('[role="dialog"]')) {
        return;
      }
      setReaderFullscreen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active]);

  useEffect(() => {
    return () => {
      setReaderFullscreen(false);
    };
  }, []);
}
