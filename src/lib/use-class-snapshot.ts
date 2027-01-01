"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  useClassSession,
  type ClassAssignment,
  type ClassRole,
  type ClassSession,
  type ClassState,
  type LiveInfo,
} from "./class-store";
import { safeReadJson } from "./safe-json";
import type { OpenAssignmentInput } from "./next-action";

/**
 * اسنپ‌شات تک‌ضربی کلاس (N1-1.b + بازآرایی فاز ۹ برای انطباق کامل با React Compiler).
 */

export function isLiveInProgress(live: LiveInfo | null | undefined): boolean {
  return live != null && live.status !== "finished";
}

export function isOpenAssignment(a: unknown): a is ClassAssignment {
  return (
    !!a &&
    typeof a === "object" &&
    (a as ClassAssignment).done !== true &&
    typeof (a as ClassAssignment).title === "string"
  );
}

export function toOpenAssignmentInputs(assignments: unknown): OpenAssignmentInput[] {
  if (!Array.isArray(assignments)) return [];
  return assignments.filter(isOpenAssignment).map((a) => ({
    title: a.title,
    dueAt: a.dueAt ?? null,
    createdAt: a.createdAt ?? null,
  }));
}

const NO_ASSIGNMENTS: OpenAssignmentInput[] = [];

export function deriveSnapshot(
  isStudent: boolean,
  state: ClassState | null,
): { liveActive: boolean; openAssignments: OpenAssignmentInput[] } {
  return {
    liveActive: isStudent ? isLiveInProgress(state?.live) : false,
    openAssignments: isStudent ? toOpenAssignmentInputs(state?.assignments) : NO_ASSIGNMENTS,
  };
}

export type ClassSnapshotStatus = "idle" | "loading" | "ok" | "error";

export interface ClassSnapshot {
  classRole: ClassRole | null;
  liveActive: boolean;
  openAssignments: OpenAssignmentInput[];
  status: ClassSnapshotStatus;
}

export interface ClassSnapshotResult extends ClassSnapshot {
  refresh: () => void;
}

interface FetchController {
  session: ClassSession | null;
  alive: boolean;
  seq: number;
  abort: AbortController | null;
}

type SnapshotOutcome =
  | { ok: true; sessionKey: string; data: ClassState }
  | { ok: false; sessionKey: string };

interface SnapshotRecord {
  sessionKey: string;
  state: ClassState | null;
  status: "ok" | "error";
}

async function runSnapshotFetch(ctrl: FetchController): Promise<SnapshotOutcome | null> {
  const cur = ctrl.session;
  if (!cur || cur.role !== "student" || !ctrl.alive) return null;
  ctrl.abort?.abort();
  const ac = new AbortController();
  ctrl.abort = ac;
  const seq = ++ctrl.seq;
  const sessionKey = `${cur.code}:${cur.key}:${cur.role}`;
  try {
    const res = await fetch(
      `/api/class/${encodeURIComponent(cur.code)}?key=${encodeURIComponent(cur.key)}&role=${cur.role}`,
      { cache: "no-store", signal: ac.signal },
    );
    if (!res.ok) throw new Error(`status ${res.status}`);
    const data = await safeReadJson<ClassState>(res);
    if (!data) throw new Error("invalid json");
    if (ctrl.alive && !ac.signal.aborted && seq === ctrl.seq && ctrl.session === cur) {
      return { ok: true, sessionKey, data };
    }
    return null;
  } catch {
    if (ctrl.alive && !ac.signal.aborted && seq === ctrl.seq && ctrl.session === cur) {
      return { ok: false, sessionKey };
    }
    return null;
  } finally {
    if (ctrl.abort === ac) ctrl.abort = null;
  }
}

export function useClassSnapshot(): ClassSnapshotResult {
  const session = useClassSession();
  const [record, setRecord] = useState<SnapshotRecord | null>(null);
  const ctrlRef = useRef<FetchController>({
    session, alive: true, seq: 0, abort: null,
  });

  const applyOutcome = useCallback((outcome: SnapshotOutcome | null) => {
    if (!outcome) return;
    if (outcome.ok) {
      setRecord({ sessionKey: outcome.sessionKey, state: outcome.data, status: "ok" });
    } else {
      setRecord((prev) => ({
        sessionKey: outcome.sessionKey,
        state: prev?.sessionKey === outcome.sessionKey ? prev.state : null,
        status: "error",
      }));
    }
  }, []);

  const refresh = useCallback(() => {
    void runSnapshotFetch(ctrlRef.current).then(applyOutcome);
  }, [applyOutcome]);

  useEffect(() => {
    const ctrl = ctrlRef.current;
    ctrl.alive = true;
    return () => {
      ctrl.alive = false;
      ctrl.abort?.abort();
      ctrl.abort = null;
    };
  }, []);

  useEffect(() => {
    const ctrl = ctrlRef.current;
    ctrl.session = session;
    ctrl.abort?.abort();
    ctrl.abort = null;
    if (!session || session.role !== "student") return;
    void runSnapshotFetch(ctrl).then(applyOutcome);
    const onVisible = () => {
      if (document.visibilityState === "visible") void runSnapshotFetch(ctrl).then(applyOutcome);
    };
    const onFocus = () => void runSnapshotFetch(ctrl).then(applyOutcome);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onFocus);
    return () => {
      ctrl.abort?.abort();
      ctrl.abort = null;
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onFocus);
    };
  }, [session, applyOutcome]);

  const isStudent = session?.role === "student";
  const activeKey = isStudent && session ? `${session.code}:${session.key}:${session.role}` : null;
  const matchedRecord = activeKey && record?.sessionKey === activeKey ? record : null;
  const effectiveState = matchedRecord ? matchedRecord.state : null;
  const status: ClassSnapshotStatus = !activeKey ? "idle" : matchedRecord ? matchedRecord.status : "loading";
  const derived = useMemo(() => deriveSnapshot(isStudent, effectiveState), [isStudent, effectiveState]);

  return {
    classRole: session?.role ?? null,
    liveActive: derived.liveActive,
    openAssignments: derived.openAssignments,
    status,
    refresh,
  };
}
