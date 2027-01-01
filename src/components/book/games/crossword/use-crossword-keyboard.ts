"use client";

import { useEffect } from "react";
import { cellsOf, type CrosswordPuzzle, type Direction } from "./grid-math";
import { shouldHandleCrosswordTab } from "./clue-navigation";

export interface KeyGuardTargetLike {
  tagName?: string;
  isContentEditable?: boolean;
}

export interface KeyGuardEventLike {
  key?: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;
  target?: KeyGuardTargetLike | null;
}

function isEditableElement(el: KeyGuardTargetLike | null | undefined): boolean {
  if (!el) return false;
  const tag = (el.tagName ?? "").toUpperCase();
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || Boolean(el.isContentEditable);
}

/** آیا رویداد صفحه‌کلید میانبر واگرد (Ctrl+Z / Cmd+Z) خارج از فیلد ورودی و دیالوگ است؟ */
export function isCrosswordUndoShortcut(
  e: KeyGuardEventLike,
  hasOpenDialog: boolean,
  activeElement?: KeyGuardTargetLike | null,
): boolean {
  if (hasOpenDialog || e.altKey || e.shiftKey) return false;
  if (!(e.ctrlKey || e.metaKey)) return false;
  if ((e.key ?? "").toLowerCase() !== "z") return false;
  return !isEditableElement(e.target) && !isEditableElement(activeElement);
}

/** آیا رویداد صفحه‌کلید باید نادیده گرفته شود (کلیدهای ترکیبی، فیلد ورودی یا دیالوگ باز)؟ */
export function shouldIgnoreCrosswordKey(
  e: KeyGuardEventLike,
  hasOpenDialog: boolean,
  activeElement?: KeyGuardTargetLike | null,
): boolean {
  if (e.ctrlKey || e.metaKey || e.altKey) return true;
  if (hasOpenDialog) return true;
  return isEditableElement(e.target) || isEditableElement(activeElement);
}

/** تغییر جهت با Space فقط روی خانه‌های تقاطعِ دوجهته (افقی + عمودی) مجاز است */
export function canToggleDirectionAtCell(
  puzzle: CrosswordPuzzle | null,
  cursor: [number, number] | null,
): boolean {
  if (!puzzle || !cursor) return false;
  const [r, c] = cursor;
  let hasAcross = false;
  let hasDown = false;
  for (const p of puzzle.placements) {
    if (cellsOf(p).some(([pr, pc]) => pr === r && pc === c)) {
      if (p.dir === "across") hasAcross = true;
      else hasDown = true;
      if (hasAcross && hasDown) return true;
    }
  }
  return false;
}

/** گام برداشتن با کلیدهای جهت‌دار به نزدیک‌ترین خانهٔ حرف‌دار در همان راستا */
export function stepArrowCursor(
  puzzle: CrosswordPuzzle,
  cursor: [number, number],
  key: string,
): [number, number] | null {
  const dr = key === "ArrowDown" ? 1 : key === "ArrowUp" ? -1 : 0;
  const dc = key === "ArrowRight" ? 1 : key === "ArrowLeft" ? -1 : 0;
  if (dr === 0 && dc === 0) return null;
  let [r, c] = cursor;
  for (let step = 0; step < 13; step++) {
    r += dr;
    c += dc;
    if (r < 0 || c < 0 || r >= puzzle.rows || c >= puzzle.cols) break;
    if (puzzle.grid[r]![c]!.letter !== "") return [r, c];
  }
  return null;
}

interface UseCrosswordKeyboardArgs {
  puzzle: CrosswordPuzzle | null;
  phase: "setup" | "playing" | "done";
  paused: boolean;
  exitAsk: boolean;
  cursor: [number, number] | null;
  typeChar: (ch: string) => void;
  backspace: () => void;
  setDir: React.Dispatch<React.SetStateAction<Direction>>;
  setCursor: React.Dispatch<React.SetStateAction<[number, number] | null>>;
  stepClue?: (delta: 1 | -1) => void;
  undoLast?: () => void;
}

export function useCrosswordKeyboard({
  puzzle, phase, paused, exitAsk, cursor, typeChar, backspace, setDir, setCursor, stepClue, undoLast,
}: UseCrosswordKeyboardArgs): void {
  useEffect(() => {
    if (phase !== "playing" || !puzzle || paused || exitAsk) return;
    const onKey = (e: KeyboardEvent) => {
      const hasOpenDialog = document.querySelector('[role="dialog"], [role="alertdialog"]') !== null;
      const target = e.target instanceof HTMLElement ? e.target : null;
      const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      const ev = { key: e.key, ctrlKey: e.ctrlKey, metaKey: e.metaKey, altKey: e.altKey, shiftKey: e.shiftKey, target };
      if (undoLast && isCrosswordUndoShortcut(ev, hasOpenDialog, active)) {
        e.preventDefault();
        undoLast();
        return;
      }
      if (shouldIgnoreCrosswordKey(ev, hasOpenDialog, active)) return;
      if (e.key === "Tab" && stepClue && shouldHandleCrosswordTab(active ?? target)) {
        e.preventDefault();
        stepClue(e.shiftKey ? -1 : 1);
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        typeChar(e.key);
      } else if (e.key === "Backspace" || e.key === "Delete") {
        e.preventDefault();
        backspace();
      } else if (e.key === " ") {
        e.preventDefault();
        if (canToggleDirectionAtCell(puzzle, cursor)) setDir((d) => (d === "across" ? "down" : "across"));
      } else if (cursor && (e.key === "ArrowRight" || e.key === "ArrowLeft" || e.key === "ArrowDown" || e.key === "ArrowUp")) {
        e.preventDefault();
        const next = stepArrowCursor(puzzle, cursor, e.key);
        if (next) setCursor(next);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, puzzle, paused, exitAsk, cursor, typeChar, backspace, setDir, setCursor, stepClue, undoLast]);
}
