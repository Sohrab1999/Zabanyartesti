"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { readApiError, type ClassAssignment, type ClassSession } from "@/lib/class-store";
import { buildProblemReviewMessage, buildQuickDueIso, type QuickDuePreset } from "./class-v2-helpers";

export type AssignKind = "review" | "quiz";

export function useTeacherAssignments(session: ClassSession, refresh: () => void) {
  const [scopedCode, setScopedCode] = useState(session.code);
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<AssignKind>("review");
  const [lesson, setLesson] = useState(1);
  const [questionCount, setQuestionCount] = useState(10);
  const [duePreset, setDuePreset] = useState<QuickDuePreset>("none");
  const [busy, setBusy] = useState(false);

  const aliveRef = useRef(true);
  const activeCodeRef = useRef(session.code);
  const busyRef = useRef(false);

  if (scopedCode !== session.code) {
    setScopedCode(session.code);
    setBusy(false);
    setTitle("");
    setDuePreset("none");
  }

  useEffect(() => {
    aliveRef.current = true;
    return () => { aliveRef.current = false; };
  }, []);

  useEffect(() => {
    activeCodeRef.current = session.code;
    busyRef.current = false;
  }, [session.code]);

  async function submit() {
    if (busyRef.current) return;
    const t = title.trim();
    if (t.length < 3) { toast.error("عنوان تکلیف باید حداقل ۳ نویسه باشد"); return; }
    const qc = Math.min(50, Math.max(5, Math.round(questionCount) || 10));
    const les = Math.min(50, Math.max(0, Math.round(lesson) || 0));
    const dueAt = buildQuickDueIso(duePreset);
    const reqCode = session.code;
    const reqKey = session.key;
    busyRef.current = true;
    setBusy(true);
    try {
      const res = await fetch(`/api/class/${encodeURIComponent(reqCode)}/assignments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teacherKey: reqKey,
          title: t,
          kind,
          lesson: kind === "review" ? les : undefined,
          questionCount: kind === "quiz" ? qc : undefined,
          ...(dueAt ? { dueAt } : {}),
        }),
      });
      if (!aliveRef.current || activeCodeRef.current !== reqCode) return;
      if (res.status === 201) {
        toast.success("تکلیف جدید برای کلاس ثبت شد");
        setTitle("");
        setDuePreset("none");
        refresh();
      } else {
        const msg = await readApiError(res, "اعلام تکلیف ممکن نشد");
        if (aliveRef.current && activeCodeRef.current === reqCode) toast.error(msg);
      }
    } catch {
      if (aliveRef.current && activeCodeRef.current === reqCode) toast.error("ارتباط با سرور برقرار نشد");
    } finally {
      if (aliveRef.current && activeCodeRef.current === reqCode) {
        busyRef.current = false;
        setBusy(false);
      }
    }
  }

  async function remind(a: ClassAssignment) {
    const reqCode = session.code;
    const reqKey = session.key;
    try {
      const res = await fetch(`/api/class/${encodeURIComponent(reqCode)}/notifications`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teacherKey: reqKey, text: `یادآوری: تکلیف «${a.title}» را فراموش نکنید.` }),
      });
      if (!aliveRef.current || activeCodeRef.current !== reqCode) return;
      if (res.status === 201) toast.success("یادآوری برای کلاس ارسال شد");
      else {
        const msg = await readApiError(res, "ارسال یادآوری ممکن نشد");
        if (aliveRef.current && activeCodeRef.current === reqCode) toast.error(msg);
      }
    } catch {
      if (aliveRef.current && activeCodeRef.current === reqCode) toast.error("ارتباط با سرور برقرار نشد");
    }
  }

  async function sendProblemReviewNotice(words: readonly { content: string; count: number }[]): Promise<boolean> {
    const text = buildProblemReviewMessage(words);
    if (!text) return false;
    const reqCode = session.code;
    const reqKey = session.key;
    try {
      const res = await fetch(`/api/class/${encodeURIComponent(reqCode)}/notifications`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teacherKey: reqKey, text }),
      });
      if (!aliveRef.current || activeCodeRef.current !== reqCode) return false;
      if (res.status === 201) {
        toast.success("اعلان مرور واژه‌های مشکل‌دار برای کلاس ارسال شد");
        refresh();
        return true;
      }
      toast.error(await readApiError(res, "ارسال اعلان مرور ممکن نشد"));
      return false;
    } catch {
      if (aliveRef.current && activeCodeRef.current === reqCode) toast.error("ارتباط با سرور برقرار نشد");
      return false;
    }
  }

  return {
    title, setTitle,
    kind, setKind,
    lesson, setLesson,
    questionCount, setQuestionCount,
    duePreset, setDuePreset,
    busy, submit, remind, sendProblemReviewNotice,
  };
}
