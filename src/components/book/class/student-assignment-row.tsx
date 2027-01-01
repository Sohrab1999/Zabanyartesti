"use client";

import { ArrowLeft, CheckCircle2, Clock, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { faNum, fmtJalaliDate, type ClassAssignment } from "@/lib/class-store";
import { resolveAssignmentAction } from "./class-studio-helpers";
import { describeDueStatus } from "./class-v2-helpers";

export function StudentAssignmentRow({
  a,
  busy,
  onOpen,
  onDone,
}: {
  a: ClassAssignment;
  busy: boolean;
  onOpen: (a: ClassAssignment) => void;
  onDone: (a: ClassAssignment) => void;
}) {
  const target = resolveAssignmentAction(a);
  const due = describeDueStatus(a.dueAt);

  return (
    <li className="flex flex-wrap items-center gap-x-2 gap-y-1.5 rounded-xl border bg-card px-3 py-2.5">
      <div className="min-w-0 flex-1 space-y-0.5">
        <p className="truncate text-[13px] font-bold">{a.title}</p>
        <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-muted-foreground tabular-nums">
          <span>
            {a.kind === "quiz"
              ? `آزمون${a.questionCount ? ` — ${faNum(a.questionCount)} سؤال` : ""}`
              : `مرور واژگان${a.lesson != null ? ` — درس ${faNum(a.lesson)}` : ""}`}
          </span>
          {a.dueAt && (
            <span
              className={cn(
                "inline-flex items-center gap-1 font-medium",
                !a.done && due.state === "overdue" && "text-rose-600 dark:text-rose-400",
                !a.done && due.state === "soon" && "text-amber-700 dark:text-amber-400",
              )}
            >
              <Clock size={11} aria-hidden /> {fmtJalaliDate(a.dueAt)}
              {!a.done && due.label ? ` (${due.label})` : ""}
            </span>
          )}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onOpen(a)}
          className="min-h-9 gap-1 border-primary/30 bg-primary/5 px-2.5 text-[11.5px] font-semibold text-primary hover:bg-primary/10"
          aria-label={`${target.label} برای تکلیف ${a.title}`}
        >
          {target.label} <ArrowLeft size={13} aria-hidden />
        </Button>
        {a.done ? (
          <span className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 text-[11.5px] font-semibold text-emerald-700 tabular-nums dark:text-emerald-400">
            <CheckCircle2 size={13} aria-hidden />
            {a.myScore != null ? `انجام شد (${faNum(a.myScore)}٪)` : "انجام شد"}
          </span>
        ) : (
          <Button size="sm" disabled={busy} onClick={() => onDone(a)} className="min-h-9 gap-1 px-3 text-[12px] font-semibold">
            {busy ? <Loader2 size={13} className="animate-spin" aria-hidden /> : <CheckCircle2 size={13} aria-hidden />}
            انجام دادم
          </Button>
        )}
      </div>
    </li>
  );
}
