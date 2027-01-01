"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useClassSession, type ClassSession } from "./class-store";
import { safeReadJson } from "./safe-json";
import type { ClassConnStatus, ClassState } from "./class-types";

export type {
  ClassAssignment,
  ClassConnStatus,
  ClassMember,
  ClassNotification,
  ClassProblem,
  ClassState,
  ClassroomInfo,
  LiveAnswered,
  LiveInfo,
  LiveLeaderRow,
  LiveQuestion,
  StudentLivePayload,
  TeacherLivePayload,
} from "./class-types";

export function useClassStatePoll(intervalMs = 4000) {
  const session = useClassSession();
  const currentCode = session?.code ?? null;
  const [scopedCode, setScopedCode] = useState<string | null>(currentCode);
  const [state, setState] = useState<ClassState | null>(null);
  const [lastSync, setLastSync] = useState<number | null>(null);
  const [liveEnded, setLiveEnded] = useState(false);
  const [connStatus, setConnStatus] = useState<ClassConnStatus>("ok");

  if (scopedCode !== currentCode) {
    setScopedCode(currentCode);
    setState(null);
    setLastSync(null);
    setLiveEnded(false);
    setConnStatus("ok");
  }

  const sessionRef = useRef<ClassSession | null>(session);
  const activeCodeRef = useRef<string | null>(currentCode);
  const abortRef = useRef<AbortController | null>(null);
  const failsRef = useRef(0);
  const aliveRef = useRef(true);
  const sawLiveRef = useRef(false);

  const fetchOnce = useCallback(async () => {
    const s = sessionRef.current;
    if (!s || !aliveRef.current) return;
    const reqCode = s.code;
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    try {
      const res = await fetch(
        `/api/class/${encodeURIComponent(reqCode)}?key=${encodeURIComponent(s.key)}&role=${s.role}`,
        { cache: "no-store", signal: ac.signal },
      );
      if (!res.ok) throw new Error(`status ${res.status}`);
      const data = await safeReadJson<ClassState>(res);
      if (!data) throw new Error("invalid json");
      if (!aliveRef.current || ac.signal.aborted || activeCodeRef.current !== reqCode) return;
      failsRef.current = 0;
      setConnStatus("ok");
      if (data.live) {
        sawLiveRef.current = true;
        setLiveEnded(false);
      } else if (sawLiveRef.current) {
        setLiveEnded(true);
      }
      setState(data);
      setLastSync(Date.now());
    } catch (err) {
      if ((err instanceof Error && err.name === "AbortError") || ac.signal.aborted) return;
      if (!aliveRef.current || activeCodeRef.current !== reqCode) return;
      failsRef.current += 1;
      const isOffline =
        (typeof navigator !== "undefined" && navigator.onLine === false) || failsRef.current >= 3;
      setConnStatus(isOffline ? "offline" : "reconnecting");
      if (failsRef.current === 3) {
        toast.error("ارتباط با کلاس برقرار نشد — در تلاش برای وصل شدن دوباره…");
      }
    }
  }, []);

  const fetchRef = useRef(fetchOnce);
  useEffect(() => {
    fetchRef.current = fetchOnce;
  }, [fetchOnce]);

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
      abortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    sessionRef.current = session;
    activeCodeRef.current = session?.code ?? null;
    sawLiveRef.current = false;
    failsRef.current = 0;
    abortRef.current?.abort();
    if (!session) return;
    const t0 = window.setTimeout(() => void fetchRef.current(), 0);
    const t = window.setInterval(() => {
      if (!document.hidden) void fetchRef.current();
    }, intervalMs);
    const onVisible = () => {
      if (document.visibilityState === "visible") void fetchRef.current();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      abortRef.current?.abort();
      window.clearTimeout(t0);
      window.clearInterval(t);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [session, intervalMs]);

  const sameSession = scopedCode === currentCode;
  return {
    state: sameSession ? state : null,
    lastSync: sameSession ? lastSync : null,
    liveEnded: sameSession ? liveEnded : false,
    connStatus: sameSession ? connStatus : ("ok" as ClassConnStatus),
    refresh: fetchOnce,
  };
}
