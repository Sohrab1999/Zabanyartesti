"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { safeReadJson } from "@/lib/safe-json";
import {
  filterCompareBookMeta,
  localDateKey,
  shortDate,
  type CompareFilterGroup,
  type ComparePayload,
  type ComparePhase,
} from "./compare-types";

export function useCompareData(filterGroup: CompareFilterGroup) {
  const [phase, setPhase] = useState<ComparePhase>("loading");
  const [payload, setPayload] = useState<ComparePayload | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const bump = () => setReloadKey((k) => k + 1);
    window.addEventListener("visionone:attempt-saved", bump);
    window.addEventListener("visionone:game-data", bump);
    window.addEventListener("storage", bump);
    return () => {
      window.removeEventListener("visionone:attempt-saved", bump);
      window.removeEventListener("visionone:game-data", bump);
      window.removeEventListener("storage", bump);
    };
  }, []);

  useEffect(() => {
    const ctrl = new AbortController();
    fetch("/api/compare", { signal: ctrl.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await safeReadJson<ComparePayload>(res);
        if (!json) throw new Error("invalid json");
        return json;
      })
      .then((json) => {
        if (!ctrl.signal.aborted) {
          setPayload(json);
          setPhase("ready");
        }
      })
      .catch((err) => {
        if (ctrl.signal.aborted || (err instanceof Error && err.name === "AbortError")) return;
        setPhase("error");
      });
    return () => {
      ctrl.abort();
    };
  }, [reloadKey]);

  const retry = useCallback(() => {
    setPhase("loading");
    setPayload(null);
    setReloadKey((k) => k + 1);
  }, []);

  const rangeDays = payload?.rangeDays ?? 90;
  const activeBookMetas = useMemo(() => filterCompareBookMeta(filterGroup), [filterGroup]);
  const rows = useMemo(() => {
    const byBook = new Map((payload?.books ?? []).map((b) => [b.book, b]));
    return activeBookMetas.map((meta) => ({ meta, row: byBook.get(meta.id) ?? null }));
  }, [activeBookMetas, payload]);

  const totalAttempts = rows.reduce((s, r) => s + (r.row?.attempts ?? 0), 0);

  const barData = useMemo(
    () =>
      rows.flatMap(({ meta, row }) =>
        row?.accuracy != null ? [{ short: meta.short, gradeLabel: meta.gradeLabel, accuracy: row.accuracy, hex: meta.hex }] : [],
      ),
    [rows],
  );

  const trendMeta = useMemo(
    () => (payload ? activeBookMetas.filter((m) => (payload.trend[m.id]?.length ?? 0) > 0) : []),
    [activeBookMetas, payload],
  );

  const trendData = useMemo(() => {
    if (!payload) return [];
    const dateKeys = new Set<string>();
    for (const m of activeBookMetas) for (const p of payload.trend[m.id] ?? []) dateKeys.add(p.date);
    const byBook = new Map(activeBookMetas.map((m) => [m.id, new Map((payload.trend[m.id] ?? []).map((p) => [p.date, p.accuracy]))]));
    return [...dateKeys].sort().map((d) => {
      const point: Record<string, number | string> = { date: shortDate(d) };
      for (const m of activeBookMetas) {
        const v = byBook.get(m.id)?.get(d);
        if (v != null) point[m.id] = v;
      }
      return point;
    });
  }, [activeBookMetas, payload]);

  const dayKeys = useMemo(() => {
    const today = new Date();
    const keys: string[] = [];
    for (let i = rangeDays - 1; i >= 0; i--) {
      keys.push(localDateKey(new Date(today.getFullYear(), today.getMonth(), today.getDate() - i)));
    }
    return keys;
  }, [rangeDays]);

  return { phase, payload, retry, rangeDays, rows, totalAttempts, barData, trendMeta, trendData, dayKeys };
}
