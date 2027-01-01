"use client";

import { useEffect, useRef, useState } from "react";
import { getBookMeta, DEFAULT_BOOK_ID } from "@/data/books/registry";
import type { BookId } from "@/data/books/types";
import { registerChapterHandler, registerNavHandler, requestView, setCurrentNavView } from "@/lib/nav-store";
import { useBook } from "@/lib/book-context";
import { getActiveBookSnapshot, setActiveBookId } from "@/lib/book-storage";
import { NAV_SHORTCUT, type ViewId } from "./nav-config";
import { commitShellHistory, isShellManagedHistoryState, parseShellUrlState } from "./shell-url-sync";

function readDuelDeepLink(): { book: BookId; hasDuelLink: boolean } | null {
  if (typeof window === "undefined") return null;
  const sp = new URLSearchParams(window.location.search);
  const duel = sp.get("duel")?.trim();
  const challenge = sp.get("challenge")?.trim();
  if (!duel && !challenge) return null;
  const rawBook = sp.get("book")?.trim() as BookId | undefined;
  const meta = rawBook ? getBookMeta(rawBook) : undefined;
  return { book: meta?.available ? meta.id : DEFAULT_BOOK_ID, hasDuelLink: true };
}

function readInitialUrlView(): ViewId | null {
  if (typeof window === "undefined") return null;
  const parsed = parseShellUrlState(window.location.search);
  if (parsed.hasExternalDeepLink) return null;
  return parsed.view ?? (parsed.lesson ? "chapter" : null);
}

function readInitialUrlChapter(bookId: string | null): { bookId: string | null; id: number } {
  if (typeof window === "undefined") return { bookId, id: 1 };
  const parsed = parseShellUrlState(window.location.search);
  return { bookId: parsed.book ?? bookId, id: parsed.lesson ?? 1 };
}

export function resolveValidChapterId(chapterId: number, chapters: readonly { id: number }[] | undefined): number {
  if (!chapters || chapters.length === 0) return chapterId;
  if (chapters.some((c) => c.id === chapterId)) return chapterId;
  return chapters.find((c) => c.id === 1)?.id ?? chapters[0].id;
}

export function useBookShellState() {
  const { bookId, data } = useBook();
  const [scopedBookId, setScopedBookId] = useState(bookId);
  const [view, setView] = useState<ViewId | null>(() => readInitialUrlView());
  const [chapterState, setChapterState] = useState<{ bookId: string | null; id: number }>(() =>
    readInitialUrlChapter(bookId),
  );
  const skipHistoryPushRef = useRef(false);
  const historyReadyRef = useRef(false);

  if (scopedBookId !== bookId) {
    setScopedBookId(bookId);
    if (chapterState.bookId !== bookId) setChapterState({ bookId, id: 1 });
  }
  const bookIdRef = useRef<string | null>(bookId);
  useEffect(() => { bookIdRef.current = bookId; }, [bookId]);

  const rawChapterId = chapterState.bookId === bookId ? chapterState.id : 1;
  const chapterId = resolveValidChapterId(rawChapterId, data?.chapters);
  const effectiveView: ViewId = view ?? (bookId ? "home" : "shelf");
  const hasData = bookId !== null && data !== null;
  const showBookViews = effectiveView !== "shelf" && effectiveView !== "compare";

  useEffect(() => {
    setCurrentNavView(effectiveView);
  }, [effectiveView]);

  // همگام‌سازی یک‌طرفه و امن URL / History API بدون لوپ رندر
  useEffect(() => {
    if (!historyReadyRef.current) {
      historyReadyRef.current = true;
      commitShellHistory("replace", bookId, effectiveView, chapterId);
      return;
    }
    if (skipHistoryPushRef.current) {
      skipHistoryPushRef.current = false;
      return;
    }
    commitShellHistory("push", bookId, effectiveView, chapterId);
  }, [bookId, effectiveView, chapterId]);

  // واکنش طبیعی به دکمه Back/Forward مرورگر و ژست بازگشت موبایل
  useEffect(() => {
    const onPopState = (e: PopStateEvent) => {
      skipHistoryPushRef.current = true;
      if (isShellManagedHistoryState(e.state)) {
        if (e.state.bookId && getActiveBookSnapshot() !== e.state.bookId) setActiveBookId(e.state.bookId);
        if (typeof e.state.chapterId === "number") {
          setChapterState({ bookId: e.state.bookId, id: e.state.chapterId });
        }
        setView(e.state.view);
        return;
      }
      const parsed = parseShellUrlState(window.location.search);
      if (parsed.book && getActiveBookSnapshot() !== parsed.book) setActiveBookId(parsed.book);
      if (parsed.lesson) setChapterState({ bookId: parsed.book ?? bookIdRef.current, id: parsed.lesson });
      setView(parsed.view ?? (parsed.book || getActiveBookSnapshot() ? "home" : "shelf"));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    const unregister = registerNavHandler((v) => setView(v));
    const link = readDuelDeepLink();
    if (link) {
      if (getActiveBookSnapshot() !== link.book) setActiveBookId(link.book);
      requestView("games");
    }
    return unregister;
  }, []);

  useEffect(
    () =>
      registerChapterHandler((lesson, targetBook) => {
        const resolvedBook = targetBook !== undefined ? targetBook : bookIdRef.current;
        setChapterState({ bookId: resolvedBook, id: lesson });
        setView("chapter");
      }),
    [],
  );

  // پیش‌گرمایش زودهنگام chunk نمای خانه موازی با دانلود داده کتاب
  useEffect(() => {
    if (effectiveView === "home" && !hasData) {
      import("@/components/book/home-view").catch(() => {});
    }
  }, [effectiveView, hasData]);

  // پایان پنجرهٔ بوت (گارد CLS): برداشتن data-boot-book پس از مونت کامل نمای نهایی
  useEffect(() => {
    if (getActiveBookSnapshot() === null) {
      document.documentElement.removeAttribute("data-boot-book");
      return;
    }
    if (!hasData) return;
    let cancelled = false;
    const tick = () => {
      if (cancelled) return;
      if (!document.querySelector("[data-boot-loading]")) {
        document.documentElement.removeAttribute("data-boot-book");
        return;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    return () => { cancelled = true; };
  }, [hasData, bookId]);

  // میان‌برهای کیبورد دسکتاپ: Alt+1..9
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const idx = Number(e.key) - 1;
      if (!Number.isInteger(idx) || idx < 0 || idx >= NAV_SHORTCUT.length) return;
      const target = document.activeElement;
      if (target instanceof HTMLElement && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable)) return;
      e.preventDefault();
      setView(NAV_SHORTCUT[idx]);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const navigate = (v: ViewId) => { setView(v); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const openChapter = (id: number) => { setChapterState({ bookId, id }); navigate("chapter"); };

  return { bookId, data, effectiveView, chapterId, hasData, showBookViews, navigate, openChapter };
}
