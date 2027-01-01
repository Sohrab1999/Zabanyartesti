"use client";

import { ArrowLeft, BookOpen, CheckCircle2, HelpCircle, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { faNum } from "@/lib/class-store";
import type { DiagnosticItem } from "@/lib/grammar-practice/types";

interface DiagnosticCheckCardProps {
  items: readonly DiagnosticItem[];
  prerequisites: readonly { id: string; labelFa: string }[];
  answers: Readonly<Record<string, number>>;
  onSelectAnswer: (itemId: string, optionIndex: number) => void;
  onStartPractice: () => void;
}

export function DiagnosticCheckCard({
  items,
  prerequisites,
  answers,
  onSelectAnswer,
  onStartPractice,
}: DiagnosticCheckCardProps) {
  const answeredCount = items.filter((item) => answers[item.id] !== undefined).length;

  return (
    <div className="space-y-4" data-diagnostic-check="true">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <h3 className="flex items-center gap-1.5 text-[14.5px] font-black text-foreground">
            <HelpCircle size={15} className="shrink-0 text-primary" aria-hidden />
            <span>بررسی تشخیصی آغازین ({faNum(items.length)} پرسش کوتاه)</span>
          </h3>
          <p className="max-w-[64ch] text-[13.5px] leading-7 text-muted-foreground">
            قبل از شروع تمرین‌ها ببینید کدام نشانه را بهتر می‌شناسید؛ اگر آماده‌اید می‌توانید مستقیم وارد تمرین شوید.
          </p>
        </div>
        <span className="text-xs font-semibold text-muted-foreground tabular-nums">
          پاسخ داده‌شده: {faNum(answeredCount)} از {faNum(items.length)}
        </span>
      </div>

      {prerequisites.length > 0 && (
        <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 border-y border-border/60 py-2.5 text-[13px] leading-6 text-muted-foreground">
          <span className="inline-flex items-center gap-1 font-bold text-foreground">
            <BookOpen size={13} className="text-primary" aria-hidden />
            <span>پیش‌نیازهای مرتبط:</span>
          </span>
          {prerequisites.map((pre, idx) => (
            <span key={pre.id}>
              {idx > 0 && <span aria-hidden="true"> · </span>}
              <span>{pre.labelFa}</span>
            </span>
          ))}
        </p>
      )}

      <div className="divide-y divide-border/60">
        {items.map((item, idx) => {
          const picked = answers[item.id];
          const hasPicked = picked !== undefined;
          const isRight = picked === item.correctIndex;

          return (
            <div key={item.id} className="space-y-2.5 py-4 first:pt-1 last:pb-1">
              <p className="text-[14px] font-bold leading-7 text-foreground">
                <span className="text-primary tabular-nums">{faNum(idx + 1)}.</span> {item.promptFa}
              </p>
              {item.promptEn && (
                <p dir="ltr" className="font-en text-left text-[14.5px] font-semibold leading-6 text-primary">
                  {item.promptEn}
                </p>
              )}

              <div className="space-y-2 pt-0.5">
                {item.options.map((opt, optIdx) => {
                  const selected = picked === optIdx;
                  const showCorrect = hasPicked && optIdx === item.correctIndex;
                  return (
                    <button
                      key={`${item.id}-${optIdx}`}
                      type="button"
                      onClick={() => onSelectAnswer(item.id, optIdx)}
                      className={cn(
                        "flex min-h-11 w-full items-center justify-between gap-2.5 rounded-xl border px-3.5 py-2.5 text-right text-[13.5px] font-semibold leading-6 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:min-h-10",
                        showCorrect && "border-emerald-500/70 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200",
                        selected && !showCorrect && "border-amber-500/70 bg-amber-500/10 text-amber-800 dark:text-amber-200",
                        !hasPicked && "border-border/70 bg-card text-foreground hover:border-primary/50 hover:bg-primary/5",
                        hasPicked && !showCorrect && !selected && "border-border/50 bg-card/50 text-muted-foreground opacity-75",
                      )}
                    >
                      <span>{opt}</span>
                      {showCorrect && <CheckCircle2 size={15} className="shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden />}
                    </button>
                  );
                })}
              </div>

              {hasPicked && (
                <p
                  role="status"
                  className={cn(
                    "flex items-start gap-2 rounded-xl px-3 py-2.5 text-[13.5px] leading-7",
                    isRight
                      ? "bg-emerald-500/10 text-emerald-800 dark:text-emerald-200"
                      : "bg-amber-500/10 text-amber-800 dark:text-amber-200",
                  )}
                >
                  <Info size={15} className="mt-1.5 shrink-0" aria-hidden />
                  <span>{item.explanationFa}</span>
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-3.5">
        <span className="text-xs leading-6 text-muted-foreground">
          پاسخ‌های تشخیصی فقط برای آمادگی اولیه است و تأثیری روی ثبت نهایی ندارد.
        </span>
        <Button
          type="button"
          size="sm"
          onClick={onStartPractice}
          className="min-h-11 w-full shrink-0 gap-1.5 whitespace-nowrap rounded-xl px-5 text-xs font-black sm:min-h-10 sm:w-auto"
        >
          <span>شروع تمرین‌ها</span>
          <ArrowLeft size={14} aria-hidden />
        </Button>
      </div>
    </div>
  );
}
