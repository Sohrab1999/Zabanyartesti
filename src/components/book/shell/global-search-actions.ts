"use client";

import type { BookId } from "@/data/books/types";
import { requestCrossBookJump } from "@/lib/cross-book-jump";
import { requestGameLaunch, requestRewardsTab, requestView } from "@/lib/nav-store";
import { setDark } from "@/lib/theme-store";
import { openWordInUniversalDictionary } from "../dictionary-view";
import { openKpiDashboard } from "../games/hub/hub-quick-actions";
import type { SearchHit } from "../global-search-types";
import type { PaletteCommand } from "./global-search-commands";

export function runSearchHitNavigation(
  hit: SearchHit,
  targetBookId: BookId,
  activeBookId: BookId | null,
  setBook: (id: BookId) => void,
): void {
  if (hit.type === "dict") {
    if (!activeBookId) setBook(targetBookId);
    openWordInUniversalDictionary(hit.targetWord ?? hit.title);
    return;
  }
  if (hit.type === "vocab" || hit.type === "grammar" || hit.type === "verb" || hit.type === "text") {
    requestCrossBookJump(
      {
        targetBookId,
        view: hit.view,
        word: hit.targetWord ?? (hit.type === "vocab" ? hit.title : undefined),
        lesson: hit.lesson,
        lessonLabel: hit.lessonLabel,
        refId: hit.refId,
        refKind: hit.refKind,
        originBookId: activeBookId,
      },
      setBook,
    );
    return;
  }
  if (activeBookId !== targetBookId) setBook(targetBookId);
  requestView(hit.view);
}

export function runPaletteCommand(
  cmd: PaletteCommand,
  activeBookId: BookId | null,
  setBook: (id: BookId) => void,
): void {
  if (cmd.kind === "book") {
    setBook(cmd.bookId);
    requestView("home");
    return;
  }
  if (cmd.kind === "studio") {
    if (!activeBookId) setBook("vision-one");
    requestView(cmd.view);
    return;
  }
  if (cmd.kind === "game") {
    if (!activeBookId) setBook("vision-one");
    requestGameLaunch(cmd.gameKey);
    return;
  }
  if (cmd.toolId === "theme-dark") { setDark(true); return; }
  if (cmd.toolId === "theme-light") { setDark(false); return; }
  if (cmd.toolId === "kpi-dashboard") { openKpiDashboard(); return; }
  if (!activeBookId) setBook("vision-one");
  requestRewardsTab("games");
}
