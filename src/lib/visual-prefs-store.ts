import { useSyncExternalStore } from "react";

export type FlashcardImageMode = "back" | "both" | "off";

export interface VisualPrefs {
  showImages: boolean;
  flashcardImageMode: FlashcardImageMode;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem?(key: string): void;
}

/** کلید استاندارد با پیشوند `visionone:` برای همگام‌سازی خودکار در `progress-backup.ts` و `account-sync` */
export const VISUAL_PREFS_KEY = "visionone:global:visual-prefs";
export const LEGACY_VOCAB_SHOW_IMAGES_KEY = "v1.vocab.showImages";
export const LEGACY_FLASHCARD_MODE_CANONICAL_KEY = "visionone:global:flashcard-image-mode";
export const LEGACY_FLASHCARD_MODE_V1_KEY = "v1.flashcard.imageMode";

export const DEFAULT_VISUAL_PREFS: VisualPrefs = { showImages: true, flashcardImageMode: "back" };

const isValidMode = (v: unknown): v is FlashcardImageMode => v === "back" || v === "both" || v === "off";

/** خواندن و مهاجرت بی‌افت تنظیمات سراسری تصویر به کلید واحد `visionone:global:visual-prefs` */
export function resolveVisualPrefs(storage: StorageLike | null | undefined): VisualPrefs {
  if (!storage) return DEFAULT_VISUAL_PREFS;
  try {
    const raw = storage.getItem(VISUAL_PREFS_KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<VisualPrefs> | null;
      if (p && typeof p === "object") {
        return {
          showImages: typeof p.showImages === "boolean" ? p.showImages : true,
          flashcardImageMode: isValidMode(p.flashcardImageMode) ? p.flashcardImageMode : "back",
        };
      }
    }
    const legShow = storage.getItem(LEGACY_VOCAB_SHOW_IMAGES_KEY);
    const legFc = storage.getItem(LEGACY_FLASHCARD_MODE_CANONICAL_KEY);
    const legV1 = storage.getItem(LEGACY_FLASHCARD_MODE_V1_KEY);
    if (legShow !== null || legFc !== null || legV1 !== null) {
      const migrated: VisualPrefs = {
        showImages: legShow === null ? true : legShow !== "false",
        flashcardImageMode: isValidMode(legFc) ? legFc : isValidMode(legV1) ? legV1 : "back",
      };
      storage.setItem(VISUAL_PREFS_KEY, JSON.stringify(migrated));
      storage.removeItem?.(LEGACY_VOCAB_SHOW_IMAGES_KEY);
      storage.removeItem?.(LEGACY_FLASHCARD_MODE_V1_KEY);
      return migrated;
    }
  } catch { /* ignore storage/JSON errors */ }
  return DEFAULT_VISUAL_PREFS;
}

const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedSnapshot: VisualPrefs = DEFAULT_VISUAL_PREFS;
let storageBound = false;

function subscribe(cb: () => void): () => void {
  if (!storageBound && typeof window !== "undefined") {
    storageBound = true;
    window.addEventListener("storage", (ev) => {
      if (!ev.key || ev.key === VISUAL_PREFS_KEY) { cachedRaw = null; listeners.forEach((fn) => fn()); }
    });
  }
  listeners.add(cb);
  return () => { listeners.delete(cb); };
}

export function readVisualPrefs(): VisualPrefs {
  if (typeof window === "undefined") return DEFAULT_VISUAL_PREFS;
  try {
    const raw = window.localStorage.getItem(VISUAL_PREFS_KEY);
    if (raw !== null && raw === cachedRaw) return cachedSnapshot;
    const resolved = resolveVisualPrefs(window.localStorage);
    cachedRaw = window.localStorage.getItem(VISUAL_PREFS_KEY);
    cachedSnapshot = resolved;
    return cachedSnapshot;
  } catch { return DEFAULT_VISUAL_PREFS; }
}

function writeVisualPrefs(updater: (prev: VisualPrefs) => VisualPrefs): VisualPrefs {
  const next = updater(readVisualPrefs());
  if (typeof window !== "undefined") {
    try {
      const serialized = JSON.stringify(next);
      window.localStorage.setItem(VISUAL_PREFS_KEY, serialized);
      window.localStorage.removeItem(LEGACY_VOCAB_SHOW_IMAGES_KEY);
      window.localStorage.removeItem(LEGACY_FLASHCARD_MODE_V1_KEY);
      cachedRaw = serialized;
      cachedSnapshot = next;
    } catch { /* ignore */ }
  }
  listeners.forEach((fn) => fn());
  return next;
}

export const setShowImages = (showImages: boolean): VisualPrefs => writeVisualPrefs((p) => ({ ...p, showImages }));
export const toggleShowImages = (): VisualPrefs => writeVisualPrefs((p) => ({ ...p, showImages: !p.showImages }));
export const setFlashcardImageMode = (mode: FlashcardImageMode): VisualPrefs =>
  writeVisualPrefs((p) => ({ ...p, flashcardImageMode: mode }));

export const useVisualPrefs = (): VisualPrefs => useSyncExternalStore(subscribe, readVisualPrefs, () => DEFAULT_VISUAL_PREFS);
export const useShowImages = (): boolean => useVisualPrefs().showImages;
export const useFlashcardImageModePref = (): FlashcardImageMode => useVisualPrefs().flashcardImageMode;
