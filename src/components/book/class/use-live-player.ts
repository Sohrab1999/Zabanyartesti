"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { readUserName } from "@/lib/name-store";
import { safeReadJson } from "@/lib/safe-json";
import { readApiError, useClassSession, type ClassConnStatus, type StudentLivePayload } from "@/lib/class-store";

export interface AnswerRecord { choice: number; correct: boolean; ms?: number }

export function useLivePlayer() {
  const session = useClassSession();
  const sessionCode = session?.code ?? null;
  const sessionKey = session?.key ?? null;
  const [scopedCode, setScopedCode] = useState<string | null>(sessionCode);
  const [data, setData] = useState<StudentLivePayload | null>(null);
  const [answers, setAnswers] = useState<Record<number, AnswerRecord>>({});
  const [submittingIdx, setSubmittingIdx] = useState<number | null>(null);
  const [pendingChoice, setPendingChoice] = useState<number | null>(null);
  const [sawLive, setSawLive] = useState(false);
  const [connStatus, setConnStatus] = useState<ClassConnStatus>("ok");

  if (scopedCode !== sessionCode) {
    setScopedCode(sessionCode); setData(null); setAnswers({});
    setSubmittingIdx(null); setPendingChoice(null); setSawLive(false); setConnStatus("ok");
  }

  const sessionRef = useRef(session);
  const quizIdRef = useRef<string | null>(null);
  const shownAtRef = useRef<number>(Date.now());
  const curIndexRef = useRef<number>(-1);
  const answersRef = useRef<Record<number, AnswerRecord>>({});
  const meNameRef = useRef<string>("");
  const lastHashRef = useRef<string>("");
  const failCountRef = useRef<number>(0);
  const pollAbortRef = useRef<AbortController | null>(null);
  const answerAbortRef = useRef<AbortController | null>(null);
  const aliveRef = useRef(true);

  useEffect(() => {
    aliveRef.current = true;
    return () => { aliveRef.current = false; pollAbortRef.current?.abort(); answerAbortRef.current?.abort(); };
  }, []);
  useEffect(() => { sessionRef.current = session; }, [session]);
  useEffect(() => {
    pollAbortRef.current?.abort(); answerAbortRef.current?.abort();
    quizIdRef.current = null; curIndexRef.current = -1; answersRef.current = {};
    lastHashRef.current = ""; meNameRef.current = ""; failCountRef.current = 0; shownAtRef.current = Date.now();
  }, [sessionCode, sessionKey]);

  const fetchLive = useCallback(async () => {
    const s = sessionRef.current;
    if (!s) return;
    pollAbortRef.current?.abort();
    const ctrl = new AbortController();
    pollAbortRef.current = ctrl;
    try {
      const hashParam = lastHashRef.current ? `&hash=${encodeURIComponent(lastHashRef.current)}` : "";
      const res = await fetch(
        `/api/class/${encodeURIComponent(s.code)}/live?key=${encodeURIComponent(s.key)}&role=student${hashParam}`,
        { cache: "no-store", signal: ctrl.signal },
      );
      if (!res.ok) throw new Error();
      const d = await safeReadJson<StudentLivePayload>(res);
      if (!d || ctrl.signal.aborted || !aliveRef.current || sessionRef.current?.code !== s.code || sessionRef.current?.key !== s.key) return;
      failCountRef.current = 0; setConnStatus("ok");
      if (d.unchanged) return;
      if (d.stateHash) lastHashRef.current = d.stateHash;

      const nextQuizId = d.live?.id ?? null;
      if (nextQuizId !== quizIdRef.current) {
        quizIdRef.current = nextQuizId; answersRef.current = {}; curIndexRef.current = -1;
        shownAtRef.current = Date.now(); setAnswers({}); setSubmittingIdx(null); setPendingChoice(null);
      }
      if (d.live) setSawLive(true);
      if (d.answered && answersRef.current[d.answered.index] === undefined) {
        answersRef.current = { ...answersRef.current, [d.answered.index]: { choice: d.answered.choice, correct: d.answered.correct } };
        setAnswers(answersRef.current);
      }
      const idx = d.live?.currentIndex ?? -1;
      if (idx !== curIndexRef.current) { curIndexRef.current = idx; shownAtRef.current = Date.now(); setSubmittingIdx(null); }
      setData(d); meNameRef.current = d.me?.displayName || meNameRef.current;
    } catch {
      if (ctrl.signal.aborted || !aliveRef.current) return;
      failCountRef.current += 1;
      setConnStatus(failCountRef.current >= 2 ? "offline" : "reconnecting");
    }
  }, []);

  const fetchRef = useRef(fetchLive);
  useEffect(() => { fetchRef.current = fetchLive; }, [fetchLive]);
  useEffect(() => {
    if (!sessionCode || !sessionKey) return;
    const t0 = window.setTimeout(() => void fetchRef.current(), 0);
    const t = window.setInterval(() => { if (!document.hidden) void fetchRef.current(); }, 2500);
    const onVis = () => { if (!document.hidden) void fetchRef.current(); };
    document.addEventListener("visibilitychange", onVis);
    return () => { window.clearTimeout(t0); window.clearInterval(t); document.removeEventListener("visibilitychange", onVis); };
  }, [sessionCode, sessionKey]);

  const answer = useCallback(async (choice: number) => {
    const s = sessionRef.current;
    const live = data?.live;
    if (!s || !live || live.status === "finished") return;
    const index = live.currentIndex;
    if (answersRef.current[index] !== undefined || submittingIdx !== null) return;
    const ctrl = new AbortController();
    answerAbortRef.current?.abort(); answerAbortRef.current = ctrl;
    const ms = Math.max(0, Date.now() - shownAtRef.current);
    setSubmittingIdx(index); setPendingChoice(choice);
    try {
      const res = await fetch(`/api/class/${encodeURIComponent(s.code)}/live`, {
        method: "PUT", headers: { "Content-Type": "application/json" }, signal: ctrl.signal,
        body: JSON.stringify({ studentKey: s.key, displayName: meNameRef.current || readUserName(), quizId: live.id, index, choice, ms }),
      });
      if (ctrl.signal.aborted || !aliveRef.current || quizIdRef.current !== live.id || sessionRef.current?.code !== s.code) return;
      if (res.ok) {
        const j = await safeReadJson<{ correct: boolean; answeredCount: number }>(res);
        if (!j || ctrl.signal.aborted || !aliveRef.current || quizIdRef.current !== live.id || sessionRef.current?.code !== s.code) return;
        answersRef.current = { ...answersRef.current, [index]: { choice, correct: j.correct, ms } };
        setAnswers(answersRef.current); lastHashRef.current = "";
      } else toast.error(await readApiError(res, "ثبت پاسخ ممکن نشد"));
    } catch {
      if (aliveRef.current && !ctrl.signal.aborted && quizIdRef.current === live.id && sessionRef.current?.code === s.code) {
        toast.error("ارتباط با سرور برقرار نشد — دوباره تلاش کن");
      }
    } finally {
      if (answerAbortRef.current === ctrl) answerAbortRef.current = null;
      if (aliveRef.current && !ctrl.signal.aborted) { setSubmittingIdx(null); setPendingChoice(null); }
    }
  }, [data?.live, submittingIdx]);

  const inScope = scopedCode === sessionCode;
  return {
    session, data: inScope ? data : null, answers: inScope ? answers : {},
    submittingIdx: inScope ? submittingIdx : null, pendingChoice: inScope ? pendingChoice : null,
    sawLive: inScope ? sawLive : false, connStatus: inScope ? connStatus : "ok",
    displayName: data?.me?.displayName || readUserName(), answer, retry: fetchLive,
  };
}
