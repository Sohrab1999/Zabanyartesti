"use client";

import { useEffect, useMemo, useRef, useState, type SetStateAction } from "react";
import { toast } from "sonner";
import { useBook } from "@/lib/book-context";
import { clearMistakes, resolveMistake, resolveMistakesBulk, useMistakes } from "@/lib/mistakes-store";
import { safeReadJson } from "@/lib/safe-json";
import { faNum } from "@/components/book/games/shared";
import { downloadMistakesCsv } from "../games/quiz/quiz-actions";
import {
  applyNotebookOptionPick, fetchNotebookQuestions, isValidQ, LIST_CAP,
  persistNotebookPracticeAttempt, PRACTICE_CAP, type NotebookQ, type PracticeSession,
} from "./notebook-types";

export { applyNotebookOptionPick };

const EMPTY_SELECTED = new Set<string>();

export function useNotebook() {
  const { bookId } = useBook();
  const { entries, count } = useMistakes();

  const [scoped, setScoped] = useState<{
    bookId: string | null;
    session: PracticeSession | null;
    idx: number;
    openId: string | null;
    selected: Set<string>;
  }>({ bookId, session: null, idx: 0, openId: null, selected: new Set() });

  const isSameBook = scoped.bookId === bookId;
  const session = isSameBook ? scoped.session : null;
  const idx = isSameBook ? scoped.idx : 0;
  const openId = isSameBook ? scoped.openId : null;
  const selected = isSameBook ? scoped.selected : EMPTY_SELECTED;

  const baseScoped = (p: typeof scoped) =>
    p.bookId === bookId ? p : { bookId, session: null, idx: 0, openId: null, selected: new Set<string>() };
  const setSession = (val: SetStateAction<PracticeSession | null>) =>
    setScoped((p) => { const b = baseScoped(p); return { ...b, session: typeof val === "function" ? val(b.session) : val }; });
  const setIdx = (val: SetStateAction<number>) =>
    setScoped((p) => { const b = baseScoped(p); return { ...b, idx: typeof val === "function" ? val(b.idx) : val }; });
  const setOpenId = (val: SetStateAction<string | null>) =>
    setScoped((p) => { const b = baseScoped(p); return { ...b, openId: typeof val === "function" ? val(b.openId) : val }; });
  const setSelected = (val: SetStateAction<Set<string>>) =>
    setScoped((p) => { const b = baseScoped(p); return { ...b, selected: typeof val === "function" ? val(b.selected) : val }; });

  const [startingBook, setStartingBook] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const starting = Boolean(bookId && startingBook === bookId);
  const aliveRef = useRef(true);
  const bookIdRef = useRef(bookId);
  const practiceAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    aliveRef.current = true;
    return () => { aliveRef.current = false; practiceAbortRef.current?.abort(); practiceAbortRef.current = null; };
  }, []);

  useEffect(() => {
    bookIdRef.current = bookId;
    practiceAbortRef.current?.abort();
    practiceAbortRef.current = null;
  }, [bookId]);

  const listed = useMemo(() => entries.slice(0, LIST_CAP), [entries]);
  const activeId = useMemo(
    () => (openId && listed.some((e) => e.id === openId) ? openId : (listed[0]?.id ?? null)),
    [openId, listed],
  );

  function toggleSelected(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  function selectAllListed() { setSelected(new Set(listed.map((e) => e.id))); }

  const [detailsByBook, setDetailsByBook] = useState<Record<string, Record<string, NotebookQ>>>({});
  const details = bookId ? (detailsByBook[bookId] ?? {}) : {};
  const idsKey = useMemo(() => listed.map((e) => e.id).join(","), [listed]);

  useEffect(() => {
    if (!bookId || !idsKey) return;
    const ctrl = new AbortController();
    fetch(`/api/questions?ids=${encodeURIComponent(idsKey)}&book=${encodeURIComponent(bookId)}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? safeReadJson<{ questions?: unknown[] }>(r) : Promise.reject(new Error(String(r.status)))))
      .then((j) => {
        if (ctrl.signal.aborted || !j) return;
        const map: Record<string, NotebookQ> = {};
        for (const q of j.questions ?? []) if (isValidQ(q)) map[q.id] = q;
        if (Object.keys(map).length > 0) setDetailsByBook((prev) => ({ ...prev, [bookId]: { ...(prev[bookId] ?? {}), ...map } }));
      })
      .catch(() => undefined);
    return () => ctrl.abort();
  }, [bookId, idsKey]);

  async function startPractice(customIds?: string[]) {
    const reqBook = bookId;
    if (!reqBook || starting) return;
    const ids = customIds ?? entries.slice(0, PRACTICE_CAP).map((e) => e.id);
    if (ids.length === 0) { toast.error("دفتر خطاها خالی است — اول چند آزمون بده 🎯"); return; }
    practiceAbortRef.current?.abort();
    const ctrl = new AbortController();
    practiceAbortRef.current = ctrl;
    setStartingBook(reqBook);
    try {
      const { ok, qs, error } = await fetchNotebookQuestions(ids, reqBook, ctrl.signal);
      if (!aliveRef.current || ctrl.signal.aborted || bookIdRef.current !== reqBook) return;
      if (!ok) { toast.error(error ?? "سؤال‌های ثبت‌شده در دفتر پیدا نشد — شاید کتاب عوض شده باشد"); return; }
      setSession({ qs, picks: Array(qs.length).fill(null), startedAt: Date.now() });
      setIdx(0); setOpenId(null);
    } catch {
      if (aliveRef.current && !ctrl.signal.aborted && bookIdRef.current === reqBook) {
        toast.error("خطا در ارتباط با سرور — اتصال اینترنتت را بررسی کن");
      }
    } finally {
      if (practiceAbortRef.current === ctrl) practiceAbortRef.current = null;
      if (aliveRef.current && bookIdRef.current === reqBook) setStartingBook(null);
    }
  }

  function pickOption(i: number) {
    if (!session) return;
    const res = applyNotebookOptionPick(session, idx, i);
    if (!res) return;
    setSession(res.nextSession);
    if (res.completed) {
      const durationSec = session.startedAt ? (Date.now() - session.startedAt) / 1000 : session.qs.length * 8;
      persistNotebookPracticeAttempt({
        qs: res.nextSession.qs, picks: res.nextSession.picks,
        correctCount: res.correctCount, durationSec, bookId,
      });
    }
  }

  function retryRemaining() {
    if (!session) return;
    const live = new Set(entries.map((e) => e.id));
    const remaining = session.qs.filter((q) => live.has(q.id));
    if (remaining.length === 0) {
      toast.success("همهٔ این خطاها سبز شد — چیزی برای تمرین دوباره نیست 🌱");
      backToNotebook(); return;
    }
    setSession({ qs: remaining, picks: Array(remaining.length).fill(null), startedAt: Date.now() });
    setIdx(0);
  }

  function backToNotebook() { setSession(null); setIdx(0); setSelected(new Set()); }
  function confirmClear() { clearMistakes(); toast.success("دفتر خطاها خالی شد — سبز شد! 🌱"); }

  function resolveQuick(id: string) {
    resolveMistake(id);
    setSelected((prev) => { if (!prev.has(id)) return prev; const next = new Set(prev); next.delete(id); return next; });
    toast.success("از دفتر خطاها حل شد 🌱");
  }

  function resolveSelectedBulk() {
    const ids = Array.from(selected);
    const removed = resolveMistakesBulk(ids);
    setSelected(new Set());
    if (removed > 0) toast.success(`${faNum(removed)} سؤال از دفتر خطاها حل شد 🌱`);
  }

  async function exportCsv(customIds?: string[]) {
    const ids = (customIds && customIds.length > 0 ? customIds : entries.map((e) => e.id));
    if (!bookId || exporting || ids.length === 0) return;
    setExporting(true);
    try { await downloadMistakesCsv(bookId, ids); }
    finally { if (aliveRef.current) setExporting(false); }
  }

  return {
    count, listed, details, session, idx, setIdx, starting, exporting, openId, activeId,
    setOpenId, selected, setSelected, toggleSelected, selectAllListed,
    startPractice, pickOption, retryRemaining, backToNotebook, confirmClear,
    resolveQuick, resolveSelectedBulk, exportCsv,
  };
}
