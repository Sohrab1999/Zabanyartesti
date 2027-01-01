"use client";

import { AlertCircle, ArrowLeft, Layers, Lightbulb, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { faNum } from "@/lib/class-store";
import type { SpecialCaseProgress } from "@/lib/grammar-practice/session-types";
import type { SpecialCaseModule } from "@/lib/grammar-practice/types";
import { PracticeItemViews } from "./practice-item-views";

interface SpecialCaseCycleProps {
  module: SpecialCaseModule;
  progress: SpecialCaseProgress;
  cycleIndex?: number;
  totalCycles?: number;
  onAdvanceStep: () => void;
  onSubmitAnswer: (payload: { rawInput: string; selectedOptionIndex?: number }) => void;
}

const STEP_LABELS: Readonly<Record<SpecialCaseProgress["step"], string>> = {
  1: "قاعدهٔ عمومی",
  2: "شرط ویژه",
  3: "مثال مقایسه‌ای",
  4: "تمرین تشخیص",
  5: "راهنمای متمرکز",
  6: "تثبیت در بافت تازه",
};

export function SpecialCaseCycle({
  module,
  progress,
  cycleIndex = 0,
  totalCycles = 1,
  onAdvanceStep,
  onSubmitAnswer,
}: SpecialCaseCycleProps) {
  const { step, consolidationIndex, lastFeedback } = progress;
  const currentConsolidation = module.consolidationItems[consolidationIndex];

  return (
    <div className="space-y-3.5 rounded-xl border border-primary/30 bg-primary/5 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-1.5 text-xs font-black text-foreground">
          <Layers size={14} className="text-primary" aria-hidden />
          <span>{module.titleFa}</span>
        </h3>
        <span className="text-[11.5px] font-bold text-primary tabular-nums">
          {totalCycles > 1 && <>چرخهٔ {faNum(cycleIndex + 1)} از {faNum(totalCycles)} · </>}
          گام {faNum(step)} از ۶ · {STEP_LABELS[step]}
        </span>
      </div>

      <p className="text-[11.5px] text-muted-foreground">{module.sourceRefFa}</p>

      {step === 1 && (
        <div className="space-y-3 rounded-xl border border-border/80 bg-card p-3.5 text-xs">
          <p className="font-bold text-foreground">۱. قاعدهٔ عمومی</p>
          <p className="leading-6 text-muted-foreground">{module.generalRuleFa}</p>
          <div className="flex justify-end">
            <Button type="button" size="sm" onClick={onAdvanceStep} className="min-h-10 gap-1.5 whitespace-nowrap rounded-lg px-4 text-xs font-black sm:h-9 sm:min-h-0">
              <span>ادامه به شرط ویژه</span>
              <ArrowLeft size={14} aria-hidden />
            </Button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-3 rounded-xl border border-border/80 bg-card p-3.5 text-xs">
          <p className="font-bold text-foreground">۲. شرط ویژه و نکتهٔ منفی</p>
          <p className="leading-6 text-muted-foreground">{module.specialConditionFa}</p>
          <div className="flex justify-end">
            <Button type="button" size="sm" onClick={onAdvanceStep} className="min-h-10 gap-1.5 whitespace-nowrap rounded-lg px-4 text-xs font-black sm:h-9 sm:min-h-0">
              <span>مشاهدهٔ مثال مقایسه‌ای</span>
              <ArrowLeft size={14} aria-hidden />
            </Button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-3">
          {module.comparisons.map((pair, idx) => (
            <div key={idx} className="space-y-2 rounded-xl border border-border/80 bg-card p-3.5 text-xs">
              <div className="text-[11px] font-semibold text-muted-foreground">
                {pair.origin === "textbook" ? "برگرفته از مثال کتاب" : "مثال مقایسه‌ای تکمیلی"}
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" dir="ltr">
                <div className="rounded-lg bg-muted/30 p-2.5 text-left">
                  <span dir="rtl" className="block text-right text-[11px] font-bold text-muted-foreground">
                    {module.generalLabelFa ?? "کنار فعل اصلی:"}
                  </span>
                  <p className="font-en mt-1 text-xs font-bold text-foreground">{pair.generalEn}</p>
                </div>
                <div className="rounded-lg bg-primary/10 p-2.5 text-left">
                  <span dir="rtl" className="block text-right text-[11px] font-bold text-primary">
                    {module.specialLabelFa ?? "کنار فعل to be:"}
                  </span>
                  <p className="font-en mt-1 text-xs font-bold text-foreground">{pair.specialEn}</p>
                </div>
              </div>
              <p className="leading-6 text-muted-foreground">{pair.noteFa}</p>
            </div>
          ))}
          <div className="flex justify-end">
            <Button type="button" size="sm" onClick={onAdvanceStep} className="min-h-10 gap-1.5 whitespace-nowrap rounded-lg px-4 text-xs font-black sm:h-9 sm:min-h-0">
              <span>ورود به تمرین تشخیص</span>
              <ArrowLeft size={14} aria-hidden />
            </Button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="space-y-2.5">
          <PracticeItemViews
            key={`sc-diag-${progress.diagnosticAttempts}`}
            item={module.diagnosticItem}
            feedback={lastFeedback?.status === "spelling-mistake" ? lastFeedback : null}
            onSubmit={onSubmitAnswer}
          />
          {lastFeedback?.status === "spelling-mistake" && (
            <p role="status" className="rounded-lg border border-sky-500/40 bg-sky-500/10 px-3 py-2 text-xs text-sky-900 dark:text-sky-100">
              {lastFeedback.messageFa}
            </p>
          )}
        </div>
      )}

      {step === 5 && (
        <div role="status" className="space-y-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-900 dark:text-amber-100">
          <div className="flex items-center gap-1.5 font-black">
            <Lightbulb size={15} aria-hidden />
            <span>راهنمای متمرکز روی شرط ویژه</span>
          </div>
          <p className="leading-6">{module.focusedHintFa}</p>
          {lastFeedback?.messageFa && (
            <p className="rounded-lg border border-border/70 bg-card px-3 py-2 text-muted-foreground">
              {lastFeedback.messageFa}
            </p>
          )}
          <div className="flex justify-end">
            <Button type="button" size="sm" variant="outline" onClick={onAdvanceStep} className="min-h-10 gap-1.5 whitespace-nowrap rounded-lg bg-card px-3.5 text-xs font-bold text-foreground sm:h-9 sm:min-h-0">
              <RotateCcw size={13} aria-hidden />
              <span>تلاش مجدد روی تمرین تشخیص</span>
            </Button>
          </div>
        </div>
      )}

      {step === 6 && currentConsolidation && (
        <div className="space-y-2.5">
          <div className="text-[11.5px] font-semibold text-muted-foreground tabular-nums">
            تمرین تثبیت {faNum(consolidationIndex + 1)} از {faNum(module.consolidationItems.length)} در بافت تازه
          </div>
          <PracticeItemViews
            key={currentConsolidation.id}
            item={currentConsolidation}
            feedback={lastFeedback && lastFeedback.status !== "correct" ? lastFeedback : null}
            onSubmit={onSubmitAnswer}
          />
          {lastFeedback && lastFeedback.status !== "correct" && (
            <div role="status" className="flex items-start gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs leading-6 text-amber-900 dark:text-amber-100">
              <AlertCircle size={14} className="mt-1 shrink-0" aria-hidden />
              <span>{lastFeedback.messageFa}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
