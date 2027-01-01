"use client";

import { useCallback, useEffect, useState } from "react";
import type { BookId } from "@/data/books/types";
import { useUserName } from "@/lib/name-store";
import { safeReadJson } from "@/lib/safe-json";
import {
  buildBoardCacheKey,
  invalidateLeaderboardCache,
  readBoardCache,
  readBookCountsCache,
  shouldRequestActiveCounts,
  writeBoardCache,
  writeBookCountsCache,
} from "./leaderboard-cache";
import type { ActiveLeaderboardGameKey, GameBoard } from "./leaderboard-helpers";

interface UseGameLeaderboardOptions {
  book: BookId;
  initialGame: ActiveLeaderboardGameKey;
}

const INVALIDATION_EVENTS = ["visionone:attempt-saved", "visionone:game-data", "storage"] as const;

/**
 * هوک واکشی، کش ۳۰ ثانیه‌ای و همگام‌سازی رویدادمحور رده‌بندی هفتگی (بدون setState در رندر).
 */
export function useGameLeaderboard({ book, initialGame }: UseGameLeaderboardOptions) {
  const guestName = useUserName().trim();
  const [picked, setPicked] = useState<{
    base: ActiveLeaderboardGameKey;
    key: ActiveLeaderboardGameKey;
  } | null>(null);
  const game: ActiveLeaderboardGameKey =
    picked && picked.base === initialGame ? picked.key : initialGame;

  const selectGame = useCallback(
    (next: ActiveLeaderboardGameKey) => setPicked({ base: initialGame, key: next }),
    [initialGame],
  );

  const cacheKey = buildBoardCacheKey(book, game, guestName);
  const cachedBoard = readBoardCache(cacheKey);
  const cachedCounts = readBookCountsCache(book);

  const [loaded, setLoaded] = useState<{ key: string; data: GameBoard } | null>(() =>
    cachedBoard ? { key: cacheKey, data: cachedBoard } : null,
  );
  const [countsState, setCountsState] = useState<{
    book: BookId;
    counts: Record<string, number>;
  } | null>(() => (cachedCounts ? { book, counts: cachedCounts } : null));
  const [failedKey, setFailedKey] = useState<string | null>(null);
  const [fetchingKey, setFetchingKey] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    const onInvalidate = () => {
      invalidateLeaderboardCache(book);
      setReloadTick((t) => t + 1);
    };
    INVALIDATION_EVENTS.forEach((ev) => window.addEventListener(ev, onInvalidate));
    return () => INVALIDATION_EVENTS.forEach((ev) => window.removeEventListener(ev, onInvalidate));
  }, [book]);

  useEffect(() => {
    const needCounts = shouldRequestActiveCounts(book);
    if (readBoardCache(cacheKey) && !needCounts) return;

    let cancelled = false;
    const ctrl = new AbortController();
    const params = new URLSearchParams({ book, category: game });
    if (needCounts) params.set("includeCounts", "1");
    if (guestName) params.set("name", guestName);

    queueMicrotask(() => {
      if (!cancelled) setFetchingKey(cacheKey);
    });

    fetch(`/api/leaderboard?${params.toString()}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? safeReadJson<Partial<GameBoard>>(r) : null))
      .then((d) => {
        if (cancelled) return;
        setFetchingKey((prev) => (prev === cacheKey ? null : prev));
        if (!d) {
          setFailedKey(cacheKey);
          return;
        }
        const nextCounts =
          d.activeCounts && typeof d.activeCounts === "object" ? d.activeCounts : undefined;
        if (nextCounts) {
          writeBookCountsCache(book, nextCounts);
          setCountsState({ book, counts: nextCounts });
        }
        const nextBoard: GameBoard = {
          weekStart: typeof d.weekStart === "string" ? d.weekStart : "",
          rows: Array.isArray(d.rows) ? d.rows : [],
          me: d.me ?? null,
          activeCounts: nextCounts,
        };
        writeBoardCache(cacheKey, nextBoard);
        setLoaded({ key: cacheKey, data: nextBoard });
        setFailedKey(null);
      })
      .catch(() => {
        if (cancelled) return;
        setFetchingKey((prev) => (prev === cacheKey ? null : prev));
        setFailedKey(cacheKey);
      });

    return () => {
      cancelled = true;
      ctrl.abort();
    };
  }, [book, game, guestName, cacheKey, reloadTick]);

  const retry = useCallback(() => {
    invalidateLeaderboardCache(book);
    setFailedKey(null);
    setReloadTick((t) => t + 1);
  }, [book]);

  const exactBoard = cachedBoard ?? (loaded && loaded.key === cacheKey ? loaded.data : null);
  const displayBoard = exactBoard ?? loaded?.data ?? null;
  const isFailed = !exactBoard && failedKey === cacheKey;
  const isRefreshing = !exactBoard && !isFailed && (fetchingKey === cacheKey || displayBoard !== null);
  const activeCounts =
    cachedCounts ?? (countsState && countsState.book === book ? countsState.counts : undefined);
  const hasIdentity = guestName.length > 0 || Boolean(exactBoard?.me);

  return { game, selectGame, board: displayBoard, isRefreshing, isFailed, activeCounts, hasIdentity, retry };
}
