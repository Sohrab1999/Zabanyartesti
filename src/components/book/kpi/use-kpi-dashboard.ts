"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useBook } from "@/lib/book-context";
import type { PlayableGameKey } from "@/lib/games-catalog";
import { OPEN_KPI_EVENT } from "@/lib/kpi-events";
import {
  requestChapter,
  requestGameLaunch,
  requestRewardsTab,
  requestView,
} from "@/lib/nav-store";
import { safeReadJson } from "@/lib/safe-json";
import type { KpiPracticeTarget } from "./kpi-action-helpers";
import { buildKpiSummaryText, downloadKpiCsv } from "./kpi-export";
import type { FetchStatus, KpiResponse } from "./kpi-helpers";
import type { KpiScopeMode } from "./kpi-toolbar";

/**
 * هوک مدیریت وضعیت، واکشی، نوسازی واقعی (`?refresh=1`)، خروجی گزارش و ناوبری داشبورد KPI.
 */
export function useKpiDashboard() {
  const { bookId, meta } = useBook();
  const activeBookLabel = meta
    ? meta.id.startsWith("grade-")
      ? meta.gradeLabel
      : meta.title
    : null;

  const [open, setOpen] = useState(false);
  const [days, setDays] = useState<number>(7);
  const [scope, setScope] = useState<KpiScopeMode>("book");
  const [data, setData] = useState<KpiResponse | null>(null);
  const [status, setStatus] = useState<FetchStatus>("idle");
  const [copied, setCopied] = useState(false);

  const effectiveScope: KpiScopeMode = bookId ? scope : "all";
  const scopeLabel =
    effectiveScope === "book" && activeBookLabel ? activeBookLabel : "همهٔ کتاب‌ها";

  const abortRef = useRef<AbortController | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const queryStateRef = useRef({ days, scope: effectiveScope, bookId });

  useEffect(() => {
    queryStateRef.current = { days, scope: effectiveScope, bookId };
  }, [days, effectiveScope, bookId]);

  const load = useCallback(
    (d: number, targetScope: KpiScopeMode, targetBookId: string | null, forceRefresh = false) => {
      abortRef.current?.abort();
      const ac = new AbortController();
      abortRef.current = ac;
      setStatus("loading");

      const params = new URLSearchParams({ days: String(d) });
      if (targetScope === "book" && targetBookId) params.set("book", targetBookId);
      if (forceRefresh) params.set("refresh", "1");

      fetch(`/api/kpi/sessions?${params.toString()}`, { signal: ac.signal })
        .then(async (r) => {
          if (!r.ok) throw new Error(`http-${r.status}`);
          const json = await safeReadJson<KpiResponse>(r);
          if (!json) throw new Error("invalid-json");
          return json;
        })
        .then((json) => {
          if (ac.signal.aborted) return;
          setData(json);
          setStatus("ok");
        })
        .catch((err: unknown) => {
          if (ac.signal.aborted || (err instanceof DOMException && err.name === "AbortError")) return;
          setStatus("error");
        });
    },
    [],
  );

  useEffect(() => {
    const onOpen = () => {
      setOpen(true);
      const { days: d, scope: s, bookId: b } = queryStateRef.current;
      load(d, s, b, false);
    };
    window.addEventListener(OPEN_KPI_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_KPI_EVENT, onOpen);
  }, [load]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) abortRef.current?.abort();
  };

  const handleSelectDays = (d: number) => {
    setDays(d);
    load(d, effectiveScope, bookId, false);
  };

  const handleSelectScope = (next: KpiScopeMode) => {
    setScope(next);
    load(days, next, bookId, false);
  };

  const handleRefresh = () => load(days, effectiveScope, bookId, true);

  const handlePracticeLesson = (target: KpiPracticeTarget) => {
    handleOpenChange(false);
    requestChapter(target.lesson, target.bookId ?? (effectiveScope === "book" ? bookId : null));
  };

  const handleGoToGames = () => {
    handleOpenChange(false);
    requestView("games");
  };

  const handleLaunchGame = (gameKey: PlayableGameKey) => {
    handleOpenChange(false);
    requestGameLaunch(gameKey);
  };

  const handleOpenLeaderboard = () => {
    handleOpenChange(false);
    requestRewardsTab("games");
  };

  const handleCopySummary = async () => {
    if (!data) return;
    try {
      await navigator.clipboard.writeText(buildKpiSummaryText(data, scopeLabel));
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      /* noop */
    }
  };

  const handleDownloadCsv = () => {
    if (!data) return;
    downloadKpiCsv(data, scopeLabel, effectiveScope === "book" && bookId ? bookId : "all");
  };

  return {
    open,
    days,
    effectiveScope,
    activeBookLabel,
    isBookFiltered: effectiveScope === "book" && Boolean(bookId),
    data,
    status,
    copied,
    canExport: Boolean(data && data.k1.totalStarts > 0),
    handleOpenChange,
    handleSelectDays,
    handleSelectScope,
    handleRefresh,
    handlePracticeLesson,
    handleGoToGames,
    handleLaunchGame,
    handleOpenLeaderboard,
    handleCopySummary,
    handleDownloadCsv,
  };
}
