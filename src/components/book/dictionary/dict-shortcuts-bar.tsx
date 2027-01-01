"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Keyboard } from "lucide-react";
import {
  DICT_SEARCH_INPUT_ID,
  DICT_SHORTCUT_ITEMS,
  resolveDictShortcut,
  type DictShortcutAction,
} from "@/lib/dictionary/dict-shortcuts";
import { speak, stopSpeaking } from "@/lib/speak";
import { seedReviewFromQuiz } from "@/lib/srs-store";
import { useStarredWords } from "@/lib/star-store";
import { cleanSpeechText } from "@/lib/word-clean";

export interface UseDictKeyboardShortcutsOptions {
  hasEntry: boolean;
  hasClosablePanel: boolean;
  onAction: (action: DictShortcutAction) => void;
}

/** هوک سبک میانبرهای کیبوردی دیکشنری (فقط خارج از فیلدهای ورودی فعال می‌شود) */
export function useDictKeyboardShortcuts({
  hasEntry,
  hasClosablePanel,
  onAction,
}: UseDictKeyboardShortcutsOptions): void {
  const onActionRef = useRef(onAction);
  useEffect(() => { onActionRef.current = onAction; }, [onAction]);

  useEffect(() => {
    const handleKeyDown = (ev: KeyboardEvent) => {
      const action = resolveDictShortcut(ev, { hasEntry, hasClosablePanel });
      if (!action) return;
      ev.preventDefault();
      onActionRef.current(action);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [hasEntry, hasClosablePanel]);
}

interface DictShortcutsBarProps {
  activeWord?: string | null;
  expandedEntry: boolean;
  quizOpen: boolean;
  onToggleExpanded: () => void;
  onClosePanels: () => void;
}

export function DictShortcutsBar({
  activeWord,
  expandedEntry,
  quizOpen,
  onToggleExpanded,
  onClosePanels,
}: DictShortcutsBarProps) {
  const { has: isStarred, toggle: toggleStar } = useStarredWords();
  const [feedback, setFeedback] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showFeedback = useCallback((msg: string) => {
    setFeedback(msg);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setFeedback(null);
      timerRef.current = null;
    }, 1800);
  }, []);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const hasEntry = Boolean(activeWord);
  const hasClosablePanel = quizOpen || expandedEntry;

  const handleShortcut = useCallback((action: DictShortcutAction) => {
    if (action === "focus-search") {
      const el = document.getElementById(DICT_SEARCH_INPUT_ID) as HTMLInputElement | null;
      if (el) { el.focus(); el.select(); }
      return;
    }
    if (action === "escape") {
      onClosePanels();
      return;
    }
    if (!activeWord) return;
    if (action === "speak-uk") {
      stopSpeaking();
      void speak(cleanSpeechText(activeWord), { accent: "uk" });
      showFeedback("پخش تلفظ UK");
    } else if (action === "speak-us") {
      stopSpeaking();
      void speak(cleanSpeechText(activeWord), { accent: "us" });
      showFeedback("پخش تلفظ US");
    } else if (action === "add-srs") {
      seedReviewFromQuiz(activeWord);
      showFeedback("به صف مرور اضافه شد");
    } else if (action === "toggle-star") {
      const wasStarred = isStarred(activeWord);
      toggleStar(activeWord);
      showFeedback(wasStarred ? "از نشان‌شده‌ها حذف شد" : "نشان شد");
    } else if (action === "toggle-fullwidth") {
      onToggleExpanded();
      showFeedback(expandedEntry ? "نمای دو‌ستونه" : "نمای تمام‌عرض");
    }
  }, [activeWord, expandedEntry, isStarred, onClosePanels, onToggleExpanded, showFeedback, toggleStar]);

  useDictKeyboardShortcuts({ hasEntry, hasClosablePanel, onAction: handleShortcut });

  return (
    <div
      aria-label="راهنمای میانبرهای کیبوردی دیکشنری"
      className="mt-2.5 hidden flex-wrap items-center justify-between gap-2 border-t border-border/50 pt-2 text-[11px] text-muted-foreground lg:flex"
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="inline-flex items-center gap-1 font-bold text-foreground/80">
          <Keyboard size={12} className="text-primary" aria-hidden />
          <span>میانبرها:</span>
        </span>
        {DICT_SHORTCUT_ITEMS.map((item) => {
          const inactive = (item.needsEntry && !hasEntry) || (item.needsPanel && !hasClosablePanel);
          return (
            <span
              key={item.action}
              className={`inline-flex items-center gap-1 transition-opacity ${inactive ? "opacity-45" : "opacity-100"}`}
            >
              <kbd
                dir="ltr"
                className="font-en inline-flex min-w-5 items-center justify-center rounded-sm border border-border/80 bg-muted/60 px-1 py-0.5 text-[11px] font-bold leading-none text-foreground"
              >
                {item.keyLabel}
              </kbd>
              <span>{item.labelFa}</span>
            </span>
          );
        })}
      </div>
      {feedback && (
        <span
          role="status"
          aria-live="polite"
          className="rounded-md border border-primary/30 bg-primary/10 px-2 py-0.5 text-[11px] font-bold text-primary"
        >
          {feedback}
        </span>
      )}
    </div>
  );
}
