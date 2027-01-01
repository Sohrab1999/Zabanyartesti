"use client";

/**
 * شنوندهٔ امن کیبورد فیزیکی «وردل ویژن» (TASK-004 — BUG-003).
 *
 * گاردهای الزامی:
 * - جلوگیری از نشت کلید هنگام تایپ در input/textarea/select/contentEditable
 * - جلوگیری از نشت کلید هنگام باز بودن هر دیالوگ (جست‌وجوی سراسری Ctrl+K، آموزش، خروج و...)
 * - جلوگیری از اسپم Toast خطا هنگام نگه داشتن کلید Enter (`e.repeat`)
 */

import { useEffect } from "react";

export interface WordleKeyGuardContext {
  active: boolean;
  paused: boolean;
  exitAsk: boolean;
  tutorialOpen: boolean;
  hasOpenDialog?: boolean;
}

export interface WordleKeyEventLike {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  repeat?: boolean;
  target?: EventTarget | null;
}

function isEditableElement(target: EventTarget | null | undefined): boolean {
  if (!target || typeof target !== "object") return false;
  const el = target as {
    tagName?: string;
    isContentEditable?: boolean;
    closest?: (selector: string) => unknown;
  };
  const tag = typeof el.tagName === "string" ? el.tagName.toUpperCase() : "";
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  if (el.isContentEditable) return true;
  if (typeof el.closest === "function") {
    return Boolean(el.closest("input, textarea, select, [contenteditable='true'], [role='textbox'], [role='combobox']"));
  }
  return false;
}

function detectOpenAppDialog(): boolean {
  if (typeof document === "undefined") return false;
  return Boolean(
    document.querySelector(
      "[data-slot='dialog-content'], [data-slot='alert-dialog-content'], [role='dialog'][data-state='open'], [role='alertdialog'][data-state='open']",
    ),
  );
}

/** تابع خالص و تست‌پذیر برای تشخیص نادیده‌گرفتن رویداد کیبورد */
export function shouldIgnoreWordleKeyEvent(
  e: WordleKeyEventLike,
  ctx: WordleKeyGuardContext,
): boolean {
  if (!ctx.active || ctx.paused || ctx.exitAsk || ctx.tutorialOpen) return true;
  if (e.ctrlKey || e.metaKey || e.altKey) return true;
  if (e.key === "Enter" && e.repeat) return true;
  if (isEditableElement(e.target)) return true;
  const hasDialog = ctx.hasOpenDialog !== undefined ? ctx.hasOpenDialog : detectOpenAppDialog();
  if (hasDialog) return true;
  return false;
}

export interface UseWordleKeyboardArgs {
  active: boolean;
  paused: boolean;
  exitAsk: boolean;
  tutorialOpen: boolean;
  onSubmit: () => void;
  onErase: () => void;
  onTypeLetter: (letter: string) => void;
}

export function useWordleKeyboard({
  active,
  paused,
  exitAsk,
  tutorialOpen,
  onSubmit,
  onErase,
  onTypeLetter,
}: UseWordleKeyboardArgs): void {
  useEffect(() => {
    if (!active || paused || exitAsk || tutorialOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (shouldIgnoreWordleKeyEvent(e, { active, paused, exitAsk, tutorialOpen })) return;
      if (e.key === "Enter") {
        e.preventDefault();
        onSubmit();
      } else if (e.key === "Backspace") {
        e.preventDefault();
        onErase();
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        onTypeLetter(e.key.toLowerCase());
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, paused, exitAsk, tutorialOpen, onSubmit, onErase, onTypeLetter]);
}
