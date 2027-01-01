"use client";

import { useCallback } from "react";
import { EyeOff, Image as ImageIcon, Layers } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  setFlashcardImageMode,
  useFlashcardImageModePref,
  type FlashcardImageMode,
  type StorageLike,
} from "@/lib/visual-prefs-store";

export type { FlashcardImageMode, StorageLike };

export const FLASHCARD_IMAGE_MODE_KEY = "visionone:global:flashcard-image-mode";
export const LEGACY_FLASHCARD_IMAGE_MODE_KEY = "v1.flashcard.imageMode";

function isValidImageMode(v: unknown): v is FlashcardImageMode {
  return v === "back" || v === "both" || v === "off";
}

/**
 * خواندن حالت نمایش تصویر با مهاجرت خودکار و بدون افت داده از کلید قدیمی `v1.flashcard.imageMode`
 * به کلید استاندارد `visionone:global:flashcard-image-mode` (حفظ سازگاری معکوس با تست‌های SRS).
 */
export function resolveFlashcardImageMode(storage: StorageLike | null | undefined): FlashcardImageMode {
  if (!storage) return "back";
  try {
    const canonical = storage.getItem(FLASHCARD_IMAGE_MODE_KEY);
    if (isValidImageMode(canonical)) return canonical;
    const legacy = storage.getItem(LEGACY_FLASHCARD_IMAGE_MODE_KEY);
    if (isValidImageMode(legacy)) {
      storage.setItem(FLASHCARD_IMAGE_MODE_KEY, legacy);
      storage.removeItem?.(LEGACY_FLASHCARD_IMAGE_MODE_KEY);
      return legacy;
    }
  } catch {
    // نادیده‌گیری خطای دسترسی به localStorage
  }
  return "back";
}

const MODE_ORDER: readonly FlashcardImageMode[] = ["back", "both", "off"];

const MODE_META: Record<
  FlashcardImageMode,
  { label: string; hint: string; icon: typeof ImageIcon }
> = {
  back: {
    label: "تصویر: پشت کارت",
    hint: "نمایش تصویر فقط در پشت فلاش‌کارت (همراه معنی)",
    icon: ImageIcon,
  },
  both: {
    label: "تصویر: هر دو رو",
    hint: "نمایش تصویر راهنما روی کارت و پشت کارت",
    icon: Layers,
  },
  off: {
    label: "تصویر: خاموش",
    hint: "مخفی‌سازی تصاویر در فلاش‌کارت",
    icon: EyeOff,
  },
};

/** هوک مدیریت حالت نمایش تصویر در فلاش‌کارت متصل به استور سراسری `visionone:global:visual-prefs` */
export function useFlashcardImageMode(): [FlashcardImageMode, (next: FlashcardImageMode) => void] {
  const mode = useFlashcardImageModePref();
  const updateMode = useCallback((next: FlashcardImageMode) => {
    setFlashcardImageMode(next);
  }, []);
  return [mode, updateMode];
}

interface FlashcardIllustrationToggleProps {
  mode: FlashcardImageMode;
  onChange: (next: FlashcardImageMode) => void;
}

/** کلید کنترلی بالای فلاش‌کارت برای تغییر حالت نمایش تصویر راهنما (`پشت کارت` / `هر دو رو` / `خاموش`) */
export function FlashcardIllustrationToggle({ mode, onChange }: FlashcardIllustrationToggleProps) {
  const meta = MODE_META[mode];
  const Icon = meta.icon;

  const handleCycle = () => {
    const nextIdx = (MODE_ORDER.indexOf(mode) + 1) % MODE_ORDER.length;
    onChange(MODE_ORDER[nextIdx]!);
  };

  return (
    <button
      type="button"
      onClick={handleCycle}
      title={meta.hint}
      aria-label={`${meta.label} — ${meta.hint}`}
      className={cn(
        "inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:min-h-9",
        mode === "off"
          ? "border-border bg-muted/40 text-muted-foreground hover:bg-muted"
          : "border-primary/35 bg-primary/10 text-primary hover:bg-primary/15",
      )}
    >
      <Icon size={14} aria-hidden />
      <span>{meta.label}</span>
    </button>
  );
}
