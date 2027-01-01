"use client";

import { Bell, CalendarClock, ClipboardList, Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { faNum, fmtJalaliDate, type ClassSession, type ClassState } from "@/lib/class-store";
import { useTeacherAssignments } from "./use-teacher-dashboard";
import { TEACHER_ASSIGNMENT_PRESETS, TEACHER_NOTIFICATION_PRESETS, type AssignmentPreset } from "./class-studio-helpers";
import { describeDueStatus, QUICK_DUE_PRESETS } from "./class-v2-helpers";

export { TeacherNotificationsCard } from "./teacher-notifications-card";
export { TEACHER_NOTIFICATION_PRESETS };

export function AssignmentsCard({ state, session, refresh }: { state: ClassState | null; session: ClassSession; refresh: () => void }) {
  const { title, setTitle, kind, setKind, lesson, setLesson, questionCount, setQuestionCount, duePreset, setDuePreset, busy, submit, remind } =
    useTeacherAssignments(session, refresh);

  const assignments = state?.assignments ?? [];
  const memberCount = state?.members?.length ?? 0;

  function applyPreset(p: AssignmentPreset) {
    setTitle(p.title);
    setKind(p.kind);
    if (p.lesson != null) setLesson(p.lesson);
    if (p.questionCount != null) setQuestionCount(p.questionCount);
  }

  return (
    <Card className="rise-in">
      <CardContent className="space-y-4 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-1.5 text-sm font-bold">
            <ClipboardList size={16} className="text-primary" aria-hidden /> تکالیف کلاس
          </h2>
          <div className="flex flex-wrap items-center gap-1.5" aria-label="الگوهای آماده تکلیف">
            <span className="text-[11px] text-muted-foreground">الگوی سریع:</span>
            {TEACHER_ASSIGNMENT_PRESETS.map((p) => (
              <button key={p.id} type="button" onClick={() => applyPreset(p)} className="min-h-8 rounded-lg border bg-muted/40 px-2.5 py-1 text-[11px] font-semibold text-foreground/85 transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3 rounded-xl border bg-muted/20 p-3">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[1fr_auto]">
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="عنوان تکلیف — مثلاً واژگان درس ۳ را مرور کن" maxLength={80} className="min-h-11" aria-label="عنوان تکلیف" />
            <div className="flex gap-1 self-start rounded-xl border bg-card p-1" role="group" aria-label="نوع تکلیف">
              <Button type="button" variant={kind === "review" ? "secondary" : "ghost"} size="sm" className="min-h-9 rounded-lg text-xs font-semibold" onClick={() => setKind("review")} aria-pressed={kind === "review"}>مرور واژگان</Button>
              <Button type="button" variant={kind === "quiz" ? "secondary" : "ghost"} size="sm" className="min-h-9 rounded-lg text-xs font-semibold" onClick={() => setKind("quiz")} aria-pressed={kind === "quiz"}>آزمون</Button>
            </div>
          </div>

          <div className="grid grid-cols-1 items-end gap-2.5 sm:grid-cols-[1fr_auto]">
            {kind === "review" ? (
              <div className="space-y-1">
                <Label htmlFor="assign-lesson" className="text-[11px] text-muted-foreground">شماره درس (۰ تا ۵۰)</Label>
                <Input id="assign-lesson" type="number" inputMode="numeric" min={0} max={50} value={lesson} onChange={(e) => setLesson(Number(e.target.value))} className="min-h-11 tabular-nums" aria-label="شماره درس مرور" />
              </div>
            ) : (
              <div className="space-y-1">
                <Label htmlFor="assign-qc" className="text-[11px] text-muted-foreground">تعداد سؤال (۵ تا ۵۰)</Label>
                <Input id="assign-qc" type="number" inputMode="numeric" min={5} max={50} value={questionCount} onChange={(e) => setQuestionCount(Number(e.target.value))} className="min-h-11 tabular-nums" aria-label="تعداد سؤال آزمون" />
              </div>
            )}
            <Button type="button" disabled={busy} onClick={() => void submit()} className="min-h-11 gap-1.5 rounded-lg font-semibold">
              {busy ? <Loader2 size={15} className="animate-spin" aria-hidden /> : <Plus size={15} aria-hidden />} اعلام تکلیف
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="مهلت تحویل تکلیف">
            <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
              <CalendarClock size={12} aria-hidden /> مهلت:
            </span>
            {QUICK_DUE_PRESETS.map((dp) => (
              <button
                key={dp.id} type="button" aria-pressed={duePreset === dp.id} onClick={() => setDuePreset(dp.id)}
                className={cn("min-h-8 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary", duePreset === dp.id ? "border-primary bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground")}
              >
                {dp.label}
              </button>
            ))}
          </div>
        </div>

        {assignments.length === 0 ? (
          <p className="rounded-xl bg-muted/45 p-3 text-center text-xs text-muted-foreground">
            هنوز تکلیفی ثبت نشده است — از فرم بالا اولین تکلیف کلاس را اعلام کن.
          </p>
        ) : (
          <ul className="max-h-96 space-y-2 overflow-y-auto pe-1" aria-label="فهرست تکالیف">
            {assignments.map((a) => {
              const pct = memberCount > 0 ? Math.round((a.doneCount / memberCount) * 100) : 0;
              const dueInfo = describeDueStatus(a.dueAt);
              return (
                <li key={a.id} className="space-y-2 rounded-xl border bg-card px-3 py-2.5">
                  <div className="space-y-0.5">
                    <p className="truncate text-xs font-bold text-foreground">{a.title}</p>
                    <div className="flex flex-wrap items-center gap-x-2 text-[11px] tabular-nums text-muted-foreground">
                      <span className={cn("font-semibold", a.kind === "quiz" ? "text-teal-700 dark:text-teal-400" : "text-emerald-700 dark:text-emerald-400")}>
                        {a.kind === "quiz" ? `آزمون ${faNum(a.questionCount ?? 0)} سؤالی` : `مرور${a.lesson != null ? ` درس ${faNum(a.lesson)}` : ""}`}
                      </span>
                      {a.avgScore != null && (<><span aria-hidden>·</span><span className="font-semibold text-primary">میانگین: {faNum(a.avgScore)}٪</span></>)}
                      {a.dueAt && (
                        <>
                          <span aria-hidden>·</span>
                          <span className={cn(dueInfo.state === "overdue" && "font-semibold text-amber-700 dark:text-amber-400")} aria-label="مهلت تکلیف">
                            مهلت: {fmtJalaliDate(a.dueAt)}{dueInfo.label ? ` (${dueInfo.label})` : ""}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Progress value={pct} className="h-2 flex-1" aria-label={`پیشرفت تکلیف ${a.title}`} />
                    <span className="w-14 shrink-0 text-[11px] tabular-nums text-muted-foreground">{faNum(a.doneCount)}/{faNum(memberCount)}</span>
                    <Button type="button" variant="ghost" size="sm" className="min-h-9 gap-1 rounded-lg px-2 text-xs font-semibold text-amber-700 dark:text-amber-400" onClick={() => void remind(a)} aria-label={`یادآوری تکلیف ${a.title}`}>
                      <Bell size={13} aria-hidden /> یادآوری
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
