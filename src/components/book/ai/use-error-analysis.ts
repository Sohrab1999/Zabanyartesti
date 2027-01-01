"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useBook, useBookData } from "@/lib/book-context";
import { notifyActivity } from "@/lib/gamification";
import { useMistakes } from "@/lib/mistakes-store";
import { readUserName } from "@/lib/name-store";
import { safeReadJson } from "@/lib/safe-json";
import { isAiFallbackResponse } from "./ai-pipeline";
import { recordTabQuotaFromResponse } from "./ai-quota-store";
import { readLastErrorAnalysis, writeLastErrorAnalysis, type StoredErrorAnalysis } from "./tutor-storage";

export interface DrillItem {
  text: string;
  options: string[];
  answer: number;
  explain: string;
}

export interface AnalysisPayload {
  pattern: string;
  summary: string;
  tip: string;
  drill: DrillItem[];
}

export interface QuestionLite {
  text: string;
  options: string[];
  answer: number;
  category?: string;
}

export function isValidAnalysis(v: unknown): v is AnalysisPayload {
  if (typeof v !== "object" || v === null) return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.pattern === "string" && o.pattern.trim().length > 0 &&
    typeof o.summary === "string" && o.summary.trim().length > 0 &&
    typeof o.tip === "string" && o.tip.trim().length > 0 &&
    Array.isArray(o.drill) && o.drill.length > 0
  );
}

export const isValidMistakeQuestionId = (id: string): boolean => /^[a-z0-9_-]{4,64}$/i.test(id.trim());

function toStoredSnapshot(bookId: string | null): StoredErrorAnalysis | null {
  const saved = readLastErrorAnalysis(bookId);
  return saved && isValidAnalysis(saved) ? saved : null;
}

type RawQ = { text?: unknown; options?: unknown; answer?: unknown; category?: unknown };
function parseQuestions(raw: RawQ[]): QuestionLite[] {
  return raw
    .filter((q) => typeof q.text === "string" && Array.isArray(q.options) && q.options.every((o) => typeof o === "string") && typeof q.answer === "number")
    .map((q) => ({ text: q.text as string, options: q.options as string[], answer: q.answer as number, category: typeof q.category === "string" ? q.category : undefined }));
}

export function useErrorAnalysis() {
  const { bookId, meta } = useBook();
  const data = useBookData();
  const { entries: mistakeEntries, count } = useMistakes();

  const [scopedBookId, setScopedBookId] = useState<string | null>(bookId);
  const [loading, setLoading] = useState(false);
  const [stored, setStored] = useState<StoredErrorAnalysis | null>(() => toStoredSnapshot(bookId));
  const [drillIdx, setDrillIdx] = useState(0);
  const [picks, setPicks] = useState<(number | null)[]>([]);
  const abortRef = useRef<AbortController | null>(null);

  if (scopedBookId !== bookId) {
    setScopedBookId(bookId);
    setLoading(false);
    setStored(toStoredSnapshot(bookId));
    setDrillIdx(0);
    setPicks([]);
  }

  useEffect(() => () => { abortRef.current?.abort(); abortRef.current = null; }, [bookId]);

  const sameBook = scopedBookId === bookId;
  const effectiveLoading = sameBook ? loading : false;
  const effectiveStored = sameBook ? stored : null;
  const effectiveAnalysis: AnalysisPayload | null = effectiveStored;
  const effectiveDrillIdx = sameBook ? drillIdx : 0;
  const effectivePicks = sameBook ? picks : [];

  const drill = effectiveAnalysis?.drill ?? [];
  const current = drill[effectiveDrillIdx];
  const pick = effectiveDrillIdx < effectivePicks.length ? (effectivePicks[effectiveDrillIdx] ?? null) : null;
  const answered = pick !== null;
  const finished = effectiveAnalysis !== null && effectiveDrillIdx >= drill.length;
  const correctCount = drill.reduce((acc, d, i) => acc + (effectivePicks[i] === d.answer ? 1 : 0), 0);

  async function analyze() {
    if (effectiveLoading) return;
    const ids = mistakeEntries.slice(0, 8).map((e) => e.id).filter(isValidMistakeQuestionId);
    if (!bookId || ids.length === 0) {
      toast.error("سؤال‌های دفتر خطاها پیدا نشد — اول چند آزمون بده");
      return;
    }
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    const targetBookId = bookId;
    setLoading(true); setStored(null); setDrillIdx(0); setPicks([]);
    try {
      const qRes = await fetch(`/api/questions?ids=${encodeURIComponent(ids.join(","))}&book=${encodeURIComponent(targetBookId)}`, { signal: ctrl.signal });
      const qJson = await safeReadJson<{ questions?: RawQ[]; error?: string }>(qRes);
      if (ctrl.signal.aborted) return;
      const questions = parseQuestions(qJson?.questions ?? []);
      if (!qRes.ok || questions.length === 0) {
        toast.error(qJson?.error ?? "سؤال‌های ثبت‌شده در دفتر خطاها پیدا نشد — شاید کتاب عوض شده باشد");
        return;
      }
      const guest = readUserName();
      const res = await fetch("/api/error-analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(guest ? { "x-visionone-name": guest } : {}) },
        signal: ctrl.signal,
        body: JSON.stringify({ questions, book: { id: targetBookId, title: data.info.title, grade: meta?.gradeLabel ?? "" } }),
      });
      recordTabQuotaFromResponse("errors", res);
      const json = await safeReadJson<{ analysis?: unknown; cached?: boolean; fallback?: boolean; error?: string }>(res);
      if (ctrl.signal.aborted) return;
      if (res.ok && json && isValidAnalysis(json.analysis)) {
        const next: StoredErrorAnalysis = {
          ...json.analysis, cached: json.cached === true, fallback: isAiFallbackResponse(res, json), updatedAt: Date.now(),
        };
        setStored(next);
        writeLastErrorAnalysis(targetBookId, next);
      } else {
        toast.error(json?.error ?? "تحلیل خطاها ساخته نشد — دوباره تلاش کن");
      }
    } catch {
      if (!ctrl.signal.aborted) toast.error("خطا در ارتباط با سرور — اتصال اینترنتت را بررسی کن");
    } finally {
      if (abortRef.current === ctrl) abortRef.current = null;
      if (!ctrl.signal.aborted) setLoading(false);
    }
  }

  function answerDrill(choice: number) {
    if (answered || !current) return;
    setPicks((prev) => {
      const next = [...prev];
      while (next.length < effectiveDrillIdx) next.push(null);
      next[effectiveDrillIdx] = choice;
      return next;
    });
    notifyActivity();
  }

  const restartDrill = () => { setDrillIdx(0); setPicks([]); };

  return {
    count, loading: effectiveLoading, analysis: effectiveAnalysis,
    cached: effectiveStored?.cached === true, isFallback: effectiveStored?.fallback === true,
    drill, drillIdx: effectiveDrillIdx, setDrillIdx, current, pick, answered, finished,
    correctCount, analyze, answerDrill, restartDrill,
  };
}
