"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { readApiError, type ClassConnStatus, type ClassSession } from "@/lib/class-store";
import { safeReadJson } from "@/lib/safe-json";

export interface ClassChallengeInfo {
  category: string;
  minScore: number;
  createdAt: string;
}

export interface ClassChallengeRow {
  name: string;
  plays: number;
  bestScore: number;
  reachedGoal: boolean;
}

export interface ClassChallengePayload {
  challenge: ClassChallengeInfo | null;
  rows: ClassChallengeRow[];
}

export const CHALLENGE_GAMES: Array<{ key: string; title: string }> = [
  { key: "memory", title: "تطبیق حافظه" },
  { key: "scramble", title: "حروف جابه‌جا" },
  { key: "cloze", title: "جای خالی" },
  { key: "word-search", title: "شکار کلمه" },
  { key: "speed-quiz", title: "تست برقی" },
  { key: "flappy-quiz", title: "فلپی گزینش" },
  { key: "snakes-ladders", title: "مار و پله واژگانی" },
  { key: "crossword", title: "جدول متقاطع" },
  { key: "wordle", title: "وردل ویژن" },
  { key: "hangman", title: "دارباز" },
  { key: "sentence-builder", title: "سازنده جمله" },
  { key: "duel", title: "دوئل دونفره" },
  { key: "duel-online", title: "دوئل آنلاین" },
  { key: "listening-hunt", title: "شکار صدا" },
  { key: "adventure-map", title: "نقشه ماجراجویی" },
  { key: "fps-shooter", title: "شوتر آموزشی" },
  { key: "spelling-bee", title: "ملکه املا" },
  { key: "20-questions", title: "بیست‌سؤالی" },
  { key: "odd-one-out", title: "کلمه ناهماهنگ" },
  { key: "riddles", title: "معماهای زبانی" },
  { key: "proverbs", title: "ضرب‌المثل‌ها" },
  { key: "connections", title: "پیوند واژگان" },
];

const CHALLENGE_GAME_TITLES = new Map(CHALLENGE_GAMES.map((g) => [g.key, g.title]));

export function challengeGameTitle(category: string): string {
  const key = (category ?? "").trim().toLowerCase();
  return CHALLENGE_GAME_TITLES.get(key) ?? (category ?? "").trim();
}

export function useClassChallenge(session: ClassSession | null, pollMs = 0) {
  const currentCode = session?.code ?? null;
  const [scopedCode, setScopedCode] = useState<string | null>(currentCode);
  const [data, setData] = useState<ClassChallengePayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(Boolean(session));
  const [connStatus, setConnStatus] = useState<ClassConnStatus>("ok");

  if (scopedCode !== currentCode) {
    setScopedCode(currentCode);
    setData(null);
    setError(null);
    setLoading(Boolean(session));
    setConnStatus("ok");
  }

  const sessionRef = useRef<ClassSession | null>(session);
  const activeCodeRef = useRef<string | null>(currentCode);
  const abortRef = useRef<AbortController | null>(null);
  const aliveRef = useRef(true);
  const failsRef = useRef(0);

  const fetchOnce = useCallback(async (showSpinner = false) => {
    const s = sessionRef.current;
    if (!s || !aliveRef.current) return;
    const reqCode = s.code;
    if (showSpinner) setLoading(true);
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    try {
      const res = await fetch(
        `/api/class/${encodeURIComponent(reqCode)}/challenge?key=${encodeURIComponent(s.key)}&role=${s.role}`,
        { cache: "no-store", signal: ac.signal },
      );
      if (!res.ok) {
        if (!aliveRef.current || ac.signal.aborted || activeCodeRef.current !== reqCode) return;
        failsRef.current += 1;
        setConnStatus(failsRef.current >= 3 ? "offline" : "reconnecting");
        setError(await readApiError(res, "دریافت چالش کلاس ممکن نشد"));
        return;
      }
      const j = await safeReadJson<ClassChallengePayload>(res);
      if (!aliveRef.current || ac.signal.aborted || activeCodeRef.current !== reqCode) return;
      if (!j) { setError("دریافت چالش کلاس ممکن نشد"); return; }
      failsRef.current = 0;
      setConnStatus("ok");
      setError(null);
      setData(j);
    } catch (err) {
      if ((err instanceof Error && err.name === "AbortError") || ac.signal.aborted) return;
      if (!aliveRef.current || activeCodeRef.current !== reqCode) return;
      failsRef.current += 1;
      const isOff = (typeof navigator !== "undefined" && navigator.onLine === false) || failsRef.current >= 3;
      setConnStatus(isOff ? "offline" : "reconnecting");
      setError("ارتباط با سرور برقرار نشد");
    } finally {
      if (aliveRef.current && !ac.signal.aborted && activeCodeRef.current === reqCode) setLoading(false);
    }
  }, []);

  const refresh = useCallback(async () => { await fetchOnce(true); }, [fetchOnce]);
  const fetchRef = useRef(fetchOnce);
  useEffect(() => { fetchRef.current = fetchOnce; }, [fetchOnce]);

  useEffect(() => {
    sessionRef.current = session;
    activeCodeRef.current = session?.code ?? null;
    aliveRef.current = true;
    failsRef.current = 0;
    abortRef.current?.abort();
    if (!session) return;
    const t0 = window.setTimeout(() => void fetchRef.current(true), 0);
    const t = pollMs > 0 ? window.setInterval(() => { if (!document.hidden) void fetchRef.current(false); }, pollMs) : undefined;
    const onVisible = () => { if (document.visibilityState === "visible") void fetchRef.current(false); };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      aliveRef.current = false;
      abortRef.current?.abort();
      window.clearTimeout(t0);
      if (t) window.clearInterval(t);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [session, pollMs]);

  const sameSession = scopedCode === currentCode;
  return {
    data: sameSession ? data : null,
    error: sameSession ? error : null,
    loading: sameSession ? loading : Boolean(session),
    connStatus: sameSession ? connStatus : ("ok" as ClassConnStatus),
    refresh,
  };
}
