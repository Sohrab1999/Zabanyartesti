"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import { DEFAULT_BOOK_ID } from "@/data/books/registry";
import { parseDeepLink, markDeepLinkUsed, describeDeepLinkTarget } from "@/lib/deep-link";
import { getActiveBookSnapshot, setActiveBookId, writeScoped } from "@/lib/book-storage";
import { requestChapter, requestView } from "@/lib/nav-store";
import { dispatchPendingDuelLaunch, setPendingDuelLaunch } from "@/lib/duel/duel-launch-store";
import { dispatchPendingClassInvite, setPendingClassInvite } from "@/lib/class-invite-store";
import { commitShellHistory, isShellManagedHistoryState } from "./shell/shell-url-sync";

let consumed = false;
const CHAPTER_KEY = "chapter";

export function DeepLinkGate() {
  useEffect(() => {
    if (consumed) return;
    consumed = true;
    if (isShellManagedHistoryState(window.history.state)) return;

    const link = parseDeepLink(window.location.search);
    const hasDuelLink = Boolean(link.duel || link.challenge);
    const hasClassLink = Boolean(link.classCode);
    if (!link.book && !link.lesson && !link.view && !hasDuelLink && !hasClassLink) return;
    markDeepLinkUsed();

    if (link.book) setActiveBookId(link.book);
    else if ((hasDuelLink || hasClassLink) && !getActiveBookSnapshot()) setActiveBookId(DEFAULT_BOOK_ID);
    if (link.lesson) writeScoped(CHAPTER_KEY, String(link.lesson));
    if (hasDuelLink) setPendingDuelLaunch({ joinCode: link.duel, challengeId: link.challenge });
    if (link.classCode) setPendingClassInvite(link.classCode);

    const targetBook = link.book ?? getActiveBookSnapshot();
    const lesson = link.lesson;
    const target =
      link.view ?? (hasDuelLink ? "games" : hasClassLink ? "class" : lesson ? "chapter" : undefined);
    const label = describeDeepLinkTarget(link);
    const finalView = target ?? (targetBook ? "home" : "shelf");

    if (target) {
      setTimeout(() => {
        if (lesson && (!link.view || link.view === "chapter") && !hasDuelLink && !hasClassLink) {
          requestChapter(lesson, targetBook);
        } else {
          requestView(target);
        }
        if (hasDuelLink) setTimeout(() => dispatchPendingDuelLaunch(), 40);
        if (hasClassLink) setTimeout(() => dispatchPendingClassInvite(), 40);
        toast.success(`ورود از لینک اشتراک‌گذاری: ${label}`);
      }, 120);
    } else {
      toast.success(`ورود از لینک اشتراک‌گذاری: ${label}`);
    }

    setTimeout(() => {
      commitShellHistory("replace", targetBook, finalView, lesson, true);
    }, 180);
  }, []);

  return null;
}

export default DeepLinkGate;
