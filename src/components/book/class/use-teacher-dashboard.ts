"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { safeReadJson } from "@/lib/safe-json";
import {
  readApiError, removeOwnedTeacherClass, setClassSession,
  type ClassSession, type TeacherLivePayload,
} from "@/lib/class-store";

export { useTeacherAssignments, type AssignKind } from "./use-teacher-assignments";

export function useTeacherTopBarActions(session: ClassSession) {
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [leaving, setLeaving] = useState(false);

  async function copyCode() {
    try { await navigator.clipboard.writeText(session.code); toast.success("کد کپی شد"); }
    catch { toast.error("کپی نشد — کد را دستی بردار"); }
  }

  function switchClass() {
    setClassSession(null);
    toast.success("به فهرست کلاس‌ها برگشتی");
  }

  async function leave() {
    if (!confirmLeave) {
      setConfirmLeave(true);
      window.setTimeout(() => setConfirmLeave(false), 3500);
      return;
    }
    setLeaving(true);
    try {
      const url = `/api/class/${encodeURIComponent(session.code)}?key=${encodeURIComponent(session.key)}`;
      const res = await fetch(url, { method: "DELETE" });
      if (!res.ok) throw new Error();
      removeOwnedTeacherClass(session.code);
      setClassSession(null);
      toast.success("کلاس حذف شد");
    } catch {
      toast.error("حذف کلاس ممکن نشد — دوباره تلاش کن");
      setLeaving(false);
      setConfirmLeave(false);
    }
  }
  return { confirmLeave, leaving, copyCode, switchClass, leave };
}

export function useTeacherLiveQuiz(session: ClassSession, refresh: () => void) {
  const [scopedCode, setScopedCode] = useState(session.code);
  const [liveData, setLiveData] = useState<TeacherLivePayload | null>(null);
  const [dismissedFinishedId, setDismissedFinishedId] = useState<string | null>(null);
  const [count, setCount] = useState(5);
  const [starting, setStarting] = useState(false);
  const [patching, setPatching] = useState(false);
  const lastHashRef = useRef<string>("");
  const activeCodeRef = useRef(session.code);

  if (scopedCode !== session.code) {
    setScopedCode(session.code);
    setLiveData(null);
    setDismissedFinishedId(null);
    setStarting(false);
    setPatching(false);
  }

  const fetchLive = useCallback(async () => {
    const reqCode = session.code;
    try {
      const hashParam = lastHashRef.current ? `&hash=${encodeURIComponent(lastHashRef.current)}` : "";
      const res = await fetch(
        `/api/class/${encodeURIComponent(reqCode)}/live?key=${encodeURIComponent(session.key)}&role=teacher${hashParam}`,
        { cache: "no-store" },
      );
      if (!res.ok) throw new Error();
      const d = await safeReadJson<TeacherLivePayload>(res);
      if (!d || activeCodeRef.current !== reqCode || d.unchanged) return;
      if (d.stateHash) lastHashRef.current = d.stateHash;
      setLiveData((prev) => (prev?.live?.status === "finished" && !d.live ? prev : d));
    } catch { /* ساکت */ }
  }, [session.code, session.key]);

  const fetchLiveRef = useRef(fetchLive);
  useEffect(() => { fetchLiveRef.current = fetchLive; }, [fetchLive]);

  useEffect(() => {
    activeCodeRef.current = session.code;
    lastHashRef.current = "";
    const t0 = window.setTimeout(() => void fetchLiveRef.current(), 0);
    const t = window.setInterval(() => { if (!document.hidden) void fetchLiveRef.current(); }, 3000);
    return () => { window.clearTimeout(t0); window.clearInterval(t); };
  }, [session.code, session.key]);

  async function start() {
    setStarting(true);
    try {
      const res = await fetch(`/api/class/${encodeURIComponent(session.code)}/live`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teacherKey: session.key, count }),
      });
      if (res.status === 201) {
        toast.success("آزمون زنده شروع شد — بچه‌ها هم‌زمان می‌بینند! 🔴");
        setDismissedFinishedId(null);
        lastHashRef.current = "";
        await fetchLiveRef.current();
        refresh();
      } else toast.error(await readApiError(res, "شروع آزمون ممکن نشد"));
    } catch { toast.error("ارتباط با سرور برقرار نشد"); }
    finally { setStarting(false); }
  }

  async function patch(action: "next" | "finish") {
    setPatching(true);
    try {
      const res = await fetch(`/api/class/${encodeURIComponent(session.code)}/live`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teacherKey: session.key, action }),
      });
      if (!res.ok) toast.error(await readApiError(res, "انجام نشد — دوباره تلاش کن"));
      else {
        lastHashRef.current = "";
        const j = (await res.json().catch(() => null)) as TeacherLivePayload | null;
        if (j?.live) setLiveData(j);
        else await fetchLiveRef.current();
      }
      if (action === "finish" && res.ok) { refresh(); toast.success("آزمون زنده تمام شد 🏁"); }
    } catch { toast.error("ارتباط با سرور برقرار نشد"); }
    finally { setPatching(false); }
  }

  const sameClass = scopedCode === session.code;
  const activePayload = sameClass ? liveData : null;
  const isDismissed =
    activePayload?.live?.status === "finished" &&
    dismissedFinishedId !== null &&
    activePayload.live.id === dismissedFinishedId;
  const dismissFinished = () => {
    if (activePayload?.live?.id) setDismissedFinishedId(activePayload.live.id);
  };

  return {
    liveData: isDismissed ? null : activePayload,
    dismissFinished, count, setCount, starting, patching, start, patch,
  };
}
