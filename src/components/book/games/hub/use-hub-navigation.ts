"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { abandonActiveGameSessions, hasActiveGameSession } from "../kit/telemetry";
import type { GameKey } from "./catalog";
import type { GameCategoryFilter } from "./games-hub-helpers";
import { readHubViewState, writeHubViewState } from "./hub-view-state";

export type PendingHubNav =
  | { kind: "hub" }
  | { kind: "game"; key: GameKey; name: string }
  | null;

/**
 * هوک مدیریت جریان ناوبری آزمایشگاه، ماندگاری فیلتر/اسکرول در sessionStorage
 * و گارد خروج ایمن در میانهٔ دور فعال بازی.
 */
export function useHubNavigation(bookKey: string) {
  const [active, setActive] = useState<GameKey | null>(null);
  const [prevBookKey, setPrevBookKey] = useState(bookKey);
  const [categoryFilter, setCategoryFilter] = useState<GameCategoryFilter>(
    () => readHubViewState(bookKey).category,
  );
  const [searchQuery, setSearchQuery] = useState(() => readHubViewState(bookKey).query);
  const [shellMounted, setShellMounted] = useState(false);
  const [pendingNav, setPendingNav] = useState<PendingHubNav>(null);

  const manualPlayingRef = useRef(false);
  const savedScrollYRef = useRef(0);
  const shouldRestoreScrollRef = useRef(false);

  if (prevBookKey !== bookKey) {
    const restored = readHubViewState(bookKey);
    setPrevBookKey(bookKey);
    setCategoryFilter(restored.category);
    setSearchQuery(restored.query);
  }

  useEffect(() => {
    writeHubViewState(bookKey, {
      category: categoryFilter,
      query: searchQuery,
      scrollY: savedScrollYRef.current,
    });
  }, [bookKey, categoryFilter, searchQuery]);

  useEffect(() => {
    if (active !== null || !shouldRestoreScrollRef.current) return;
    shouldRestoreScrollRef.current = false;
    const targetY = savedScrollYRef.current || readHubViewState(bookKey).scrollY;
    if (targetY <= 0) return;
    const raf = requestAnimationFrame(() =>
      window.scrollTo({ top: targetY, behavior: "auto" }),
    );
    return () => cancelAnimationFrame(raf);
  }, [active, bookKey]);

  const enterGame = useCallback(
    (key: GameKey) => {
      if (active === null && typeof window !== "undefined") {
        savedScrollYRef.current = window.scrollY;
        writeHubViewState(bookKey, {
          category: categoryFilter,
          query: searchQuery,
          scrollY: window.scrollY,
        });
      }
      manualPlayingRef.current = false;
      setShellMounted(false);
      setActive(key);
    },
    [active, bookKey, categoryFilter, searchQuery],
  );

  const commitNav = useCallback((nav: Exclude<PendingHubNav, null>) => {
    abandonActiveGameSessions("exit");
    manualPlayingRef.current = false;
    setShellMounted(false);
    setPendingNav(null);
    if (nav.kind === "hub") {
      shouldRestoreScrollRef.current = true;
      setActive(null);
    } else {
      setActive(nav.key);
    }
  }, []);

  const requestNav = useCallback(
    (nav: Exclude<PendingHubNav, null>) => {
      if (hasActiveGameSession() || manualPlayingRef.current) {
        setPendingNav(nav);
        return;
      }
      commitNav(nav);
    },
    [commitNav],
  );

  const setManualPlaying = useCallback((playing: boolean) => {
    manualPlayingRef.current = playing;
  }, []);

  return {
    active,
    categoryFilter,
    setCategoryFilter,
    searchQuery,
    setSearchQuery,
    shellMounted,
    setShellMounted,
    pendingNav,
    setPendingNav,
    enterGame,
    commitNav,
    requestNav,
    setManualPlaying,
  };
}
