"use client";

import { useEffect, type RefObject } from "react";
import { speak } from "@/lib/speak";
import { useVoiceSpeed } from "@/lib/voice-store";

export type VocabKeyboardAction =
  | "next"
  | "prev"
  | "toggle-learned"
  | "toggle-star"
  | "pronounce"
  | "focus-search"
  | null;

export interface KeyboardEventLike {
  key: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
  target?: EventTarget | null;
}

/** بررسی ایمن بودن عنصر هدف برای اجرای میان‌بر (عدم تداخل با فیلدهای ورودی و منوهای select) */
export function isEditableTarget(target: EventTarget | null | undefined): boolean {
  if (!target || typeof target !== "object") return false;
  const el = target as { tagName?: string; isContentEditable?: boolean };
  const tag = (el.tagName ?? "").toUpperCase();
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  return Boolean(el.isContentEditable);
}

/** نگاشت خالص کلید فشرده‌شده به اقدام کاوشگر واژگان (قابل تست مستقل بدون DOM) */
export function resolveVocabKeyboardAction(e: KeyboardEventLike): VocabKeyboardAction {
  if (e.ctrlKey || e.metaKey || e.altKey) return null;
  if (isEditableTarget(e.target)) return null;
  if (e.key === "/") return "focus-search";
  if (e.key === "ArrowDown") return "next";
  if (e.key === "ArrowUp") return "prev";
  const lower = e.key.toLowerCase();
  if (lower === "l") return "toggle-learned";
  if (lower === "s") return "toggle-star";
  if (lower === "p") return "pronounce";
  return null;
}

export interface UseVocabKeyboardNavOptions {
  enabled: boolean;
  activeWord: string | null;
  searchInputRef: RefObject<HTMLInputElement | null>;
  onPrev: () => void;
  onNext: () => void;
  onToggleLearned: () => void;
  onToggleStar: () => void;
}

/**
 * هوک میان‌برهای کیبورد کاوشگر واژگان (فاز ۲-۴):
 * ↑/↓ (جابه‌جایی واژه)، L (ثبت یادگیری)، S (نشان‌گذاری)، P (تلفظ)، / (فوکوس جست‌وجو).
 */
export function useVocabKeyboardNav({
  enabled,
  activeWord,
  searchInputRef,
  onPrev,
  onNext,
  onToggleLearned,
  onToggleStar,
}: UseVocabKeyboardNavOptions): void {
  const { speed } = useVoiceSpeed();

  useEffect(() => {
    if (!enabled) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const action = resolveVocabKeyboardAction(e);
      if (!action) return;
      if (action === "focus-search") {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }
      if (!activeWord) return;
      if (action === "next") {
        e.preventDefault();
        onNext();
      } else if (action === "prev") {
        e.preventDefault();
        onPrev();
      } else if (action === "toggle-learned") {
        e.preventDefault();
        onToggleLearned();
      } else if (action === "toggle-star") {
        e.preventDefault();
        onToggleStar();
      } else if (action === "pronounce") {
        e.preventDefault();
        void speak(activeWord, { speed });
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [enabled, activeWord, speed, searchInputRef, onPrev, onNext, onToggleLearned, onToggleStar]);
}
