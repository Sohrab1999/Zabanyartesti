"use client";

import { useEffect, useRef, useState } from "react";
import { ClipboardList } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { useBook } from "@/lib/book-context";
import { requestChapter, requestView } from "@/lib/nav-store";
import { notifyActivity } from "@/lib/gamification";
import { faNum, readApiError, type ClassAssignment, type ClassSession, type ClassState } from "@/lib/class-store";
import { resolveAssignmentAction } from "./class-studio-helpers";
import {
  filterStudentAssignments, resolveClassBookId, summarizeStudentAssignments, type StudentAssignmentFilter,
} from "./class-v2-helpers";
import { StudentAssignmentRow } from "./student-assignment-row";

export { NotificationsCard } from "./student-notifications-card";

const FILTER_TABS: readonly { id: StudentAssignmentFilter; label: string }[] = [
  { id: "all", label: "همه" },
  { id: "open", label: "باز" },
  { id: "done", label: "انجام‌شده" },
];

export function StudentAssignmentsCard({
  state, session, refresh,
}: {
  state: ClassState | null;
  session: ClassSession;
  refresh: () => void;
}) {
  const { bookId, setBook } = useBook();
  const [filter, setFilter] = useState<StudentAssignmentFilter>("all");
  const [busyState, setBusyState] = useState<{ code: string; id: string } | null>(null);
  const aliveRef = useRef(true);
  const activeCodeRef = useRef(session.code);
  const busyId = busyState?.code === session.code ? busyState.id : null;

  useEffect(() => { aliveRef.current = true; return () => { aliveRef.current = false; }; }, []);
  useEffect(() => { activeCodeRef.current = session.code; }, [session.code]);

  const assignments = state?.assignments ?? [];
  const summary = summarizeStudentAssignments(assignments);
  const visible = filterStudentAssignments(assignments, filter);

  function openAssignmentTarget(a: ClassAssignment) {
    const classroomBook = resolveClassBookId(state?.classroom.book);
    if (classroomBook && classroomBook !== bookId) setBook(classroomBook);
    const target = resolveAssignmentAction(a);
    if (target.chapter != null && a.kind === "review") {
      requestChapter(target.chapter);
      return;
    }
    requestView(target.section);
  }

  async function done(a: ClassAssignment) {
    if (busyId === a.id) return;
    const reqCode = session.code;
    const reqKey = session.key;
    setBusyState({ code: reqCode, id: a.id });
    try {
      const res = await fetch(`/api/class/${encodeURIComponent(reqCode)}/assignments`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentKey: reqKey, assignmentId: a.id }),
      });
      if (!aliveRef.current || activeCodeRef.current !== reqCode) return;
      if (res.ok) {
        toast.success(a.myScore != null ? "تکلیف و نمره ثبت شد" : "تکلیف با موفقیت ثبت شد");
        notifyActivity();
        refresh();
      } else {
        const msg = await readApiError(res, "ثبت تکلیف ممکن نشد");
        if (aliveRef.current && activeCodeRef.current === reqCode) toast.error(msg);
      }
    } catch {
      if (aliveRef.current && activeCodeRef.current === reqCode) toast.error("ارتباط با سرور برقرار نشد");
    } finally {
      if (aliveRef.current && activeCodeRef.current === reqCode) setBusyState(null);
    }
  }

  return (
    <Card className="rise-in rise-in-2">
      <CardContent className="space-y-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-1.5 text-sm font-bold">
            <ClipboardList size={16} className="text-primary" aria-hidden /> تکالیف کلاس
          </h2>
          {summary.total > 0 && (
            <span className="text-[11.5px] font-semibold text-muted-foreground tabular-nums">
              {faNum(summary.done)} از {faNum(summary.total)} انجام‌شده ({faNum(summary.percent)}٪)
            </span>
          )}
        </div>

        {summary.total > 0 && (
          <div className="space-y-2">
            <div className="h-1.5 overflow-hidden rounded-sm bg-muted">
              <div className="h-full bg-emerald-500 transition-all" style={{ width: `${summary.percent}%` }} />
            </div>
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="فیلتر تکالیف">
              {FILTER_TABS.map((t) => {
                const count = t.id === "all" ? summary.total : t.id === "open" ? summary.open : summary.done;
                return (
                  <Button
                    key={t.id} type="button" size="sm" variant={filter === t.id ? "secondary" : "outline"}
                    onClick={() => setFilter(t.id)} aria-pressed={filter === t.id}
                    className="h-8 gap-1 px-2.5 text-[11.5px] font-semibold tabular-nums"
                  >
                    {t.label} ({faNum(count)})
                  </Button>
                );
              })}
            </div>
          </div>
        )}

        {assignments.length === 0 ? (
          <p className="rounded-xl bg-muted/50 p-3 text-center text-[12px] text-muted-foreground">
            هنوز تکلیفی ثبت نشده — به محض ارسال معلم اینجا نمایش داده می‌شود.
          </p>
        ) : visible.length === 0 ? (
          <p className="rounded-xl bg-muted/50 p-3 text-center text-[12px] text-muted-foreground">
            تکلیفی در این فیلتر وجود ندارد.
          </p>
        ) : (
          <ul className="max-h-96 space-y-2 overflow-y-auto pe-1" aria-label="فهرست تکالیف">
            {visible.map((a) => (
              <StudentAssignmentRow
                key={a.id} a={a} busy={busyId === a.id}
                onOpen={openAssignmentTarget} onDone={(item) => void done(item)}
              />
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
