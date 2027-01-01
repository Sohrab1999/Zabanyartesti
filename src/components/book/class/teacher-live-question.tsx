"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { faNum, type TeacherLivePayload } from "@/lib/class-store";

export function TeacherLiveQuestion({
  q,
  answeredCount,
  memberCount,
}: {
  q: TeacherLivePayload["question"];
  answeredCount: number;
  memberCount: number;
}) {
  const answerPct = memberCount > 0 ? Math.min(100, Math.round((answeredCount / memberCount) * 100)) : 0;

  return (
    <div className="space-y-3">
      {q ? (
        <div className="space-y-2 rounded-xl border bg-background p-3.5" aria-label="سؤال جاری آزمون زنده">
          <p dir="ltr" className="font-en text-[15px] font-bold leading-relaxed">{q.text}</p>
          <div className="grid gap-1.5">
            {q.options.map((o, i) => (
              <div
                key={i}
                className={cn(
                  "flex items-center gap-2 rounded-lg border px-3 py-2 text-[13px]",
                  i === q.answer
                    ? "border-emerald-500/50 bg-emerald-500/10 font-semibold text-emerald-700 dark:text-emerald-400"
                    : "bg-muted/30 text-foreground/80",
                )}
              >
                <span dir="ltr" className="font-en text-[11px] text-muted-foreground">{String.fromCharCode(65 + i)})</span>
                <span dir="ltr" className="font-en">{o}</span>
                {i === q.answer && <CheckCircle2 size={15} className="ms-auto shrink-0" aria-hidden />}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2 rounded-xl border bg-background p-3.5 text-[12.5px] text-muted-foreground">
          <Loader2 size={14} className="animate-spin" aria-hidden /> در حال آماده‌سازی سؤال اول…
        </div>
      )}

      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[12px] text-muted-foreground tabular-nums">
          <span>پاسخ‌دهندگان تا این لحظه</span>
          <span className="font-semibold text-foreground">
            {faNum(answeredCount)}
            {memberCount > 0 ? ` از ${faNum(memberCount)} نفر (${faNum(answerPct)}٪)` : " نفر"}
          </span>
        </div>
        {memberCount > 0 && (
          <div className="h-1.5 overflow-hidden rounded-sm bg-muted">
            <div className="h-full bg-primary transition-all" style={{ width: `${answerPct}%` }} />
          </div>
        )}
      </div>
    </div>
  );
}
