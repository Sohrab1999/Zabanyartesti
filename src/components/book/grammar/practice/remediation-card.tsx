"use client";

import { ArrowLeft, BookMarked, RefreshCw, Repeat } from "lucide-react";
import { Button } from "@/components/ui/button";
import { requestView } from "@/lib/nav-store";
import type { GrammarErrorRule, RemediationPack } from "@/lib/grammar-practice/types";

interface RemediationCardProps {
  remediation: RemediationPack;
  activeRule?: GrammarErrorRule;
  onAcknowledge: () => void;
}

export function RemediationCard({
  remediation,
  activeRule,
  onAcknowledge,
}: RemediationCardProps) {
  return (
    <div
      data-remediation-card="true"
      className="space-y-4 rounded-2xl border border-amber-500/35 bg-amber-500/[0.04] p-4 sm:p-5"
    >
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-[14.5px] font-black text-amber-800 dark:text-amber-200">
          <RefreshCw size={15} className="shrink-0" aria-hidden />
          <span>{remediation.titleFa}</span>
        </div>
        <p className="max-w-[64ch] text-[13.5px] leading-7 text-muted-foreground">
          چون دو خطای پیاپی روی یک الگوی مشابه رخ داد، این مقایسهٔ فشرده را مرور کنید و سپس ۲ تمرین تقویتی کوتاه را حل کنید.
        </p>
      </div>

      {activeRule && (
        <div className="border-y border-amber-500/20 py-3 text-[14px] leading-7">
          <div className="flex items-center gap-1.5 font-bold text-foreground">
            <BookMarked size={14} className="shrink-0 text-primary" aria-hidden />
            <span>نکتهٔ متمرکز: {activeRule.titleFa}</span>
          </div>
          <p className="mt-1 text-[13.5px] text-muted-foreground">{activeRule.hints.ruleSummaryFa}</p>
        </div>
      )}

      {remediation.decisionBranches && remediation.decisionBranches.length > 0 && (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {remediation.decisionBranches.map((branch, idx) => (
            <div key={idx} className="space-y-1.5 rounded-xl border border-border/70 bg-card/90 p-3">
              <p className="text-[13.5px] font-black leading-6 text-foreground">{branch.conditionFa}</p>
              <p dir="ltr" className="font-en rounded-lg bg-primary/10 px-2.5 py-1 text-left text-xs font-bold text-primary">
                {branch.choiceEn}
              </p>
              <p className="text-xs leading-6 text-muted-foreground">{branch.cuesFa}</p>
              <p dir="ltr" className="font-en text-left text-xs font-semibold text-foreground/90">
                {branch.exampleEn}
              </p>
            </div>
          ))}
        </div>
      )}

      {remediation.sequenceStrip && remediation.sequenceStrip.steps.length > 0 && (
        <div className="space-y-2.5 rounded-xl border border-border/70 bg-card/90 p-3.5">
          <p className="text-[14px] font-black text-foreground">{remediation.sequenceStrip.titleFa}</p>
          <p className="text-[13px] leading-6 text-muted-foreground">
            {remediation.sequenceStrip.directionHintFa}
          </p>
          <div dir="ltr" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {remediation.sequenceStrip.steps.map((step, idx) => (
              <div
                key={idx}
                className="flex flex-col items-center justify-between gap-1 rounded-lg border border-border/70 bg-muted/25 px-2.5 py-2 text-center"
              >
                <span className="text-[11px] font-black text-primary">{step.badgeFa}</span>
                <span dir="rtl" className="text-[11.5px] font-semibold leading-5 text-muted-foreground">
                  {step.labelFa}
                </span>
                <span className="font-en text-xs font-bold text-foreground">{step.exampleEn}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-2.5">
        {remediation.comparisonRows.map((row, idx) => (
          <div key={idx} className="space-y-2.5 rounded-xl border border-border/70 bg-card/90 p-3.5">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="space-y-1 rounded-lg bg-muted/30 p-3">
                <p className="text-xs font-bold text-primary">{row.leftTitleFa}</p>
                <p dir="ltr" className="font-en text-left text-[13.5px] font-bold text-foreground">
                  {row.leftFormulaEn}
                </p>
              </div>
              <div className="space-y-1 rounded-lg bg-muted/30 p-3">
                <p className="text-xs font-bold text-sky-700 dark:text-sky-300">{row.rightTitleFa}</p>
                <p dir="ltr" className="font-en text-left text-[13.5px] font-bold text-foreground">
                  {row.rightFormulaEn}
                </p>
              </div>
            </div>
            <p className="text-[13.5px] leading-7 text-muted-foreground">{row.noteFa}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
        {remediation.referenceAction ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => requestView(remediation.referenceAction!.viewId)}
            className="min-h-11 shrink-0 gap-1.5 whitespace-nowrap rounded-xl bg-card px-4 text-xs font-bold text-primary hover:text-primary sm:min-h-10"
          >
            <Repeat size={14} aria-hidden />
            <span>{remediation.referenceAction.labelFa}</span>
          </Button>
        ) : (
          <span />
        )}
        <Button
          type="button"
          size="sm"
          onClick={onAcknowledge}
          className="min-h-11 w-full shrink-0 gap-1.5 whitespace-nowrap rounded-xl px-5 text-xs font-black sm:min-h-10 sm:w-auto"
        >
          <span>شروع ۲ تمرین تقویتی</span>
          <ArrowLeft size={14} aria-hidden />
        </Button>
      </div>
    </div>
  );
}
