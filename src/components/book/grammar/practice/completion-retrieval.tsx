"use client";

import { useState, type FormEvent } from "react";
import { CheckCheck, CheckCircle2, Info, PenLine, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { faNum } from "@/lib/class-store";
import {
  checkRetrievalSubmission,
  type RetrievalSentenceFeedback,
} from "@/lib/grammar-practice/retrieval-checker";
import type { CompletionStatus } from "@/lib/grammar-practice/session-types";
import type { RetrievalPromptConfig } from "@/lib/grammar-practice/types";

interface CompletionRetrievalProps {
  completion: CompletionStatus;
  retrievalPrompt: RetrievalPromptConfig;
  onRestart: () => void;
}

export function CompletionRetrieval({
  completion,
  retrievalPrompt,
  onRestart,
}: CompletionRetrievalProps) {
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [results, setResults] = useState<readonly RetrievalSentenceFeedback[] | null>(null);

  function handleCheck(e: FormEvent) {
    e.preventDefault();
    setResults(checkRetrievalSubmission(inputs, retrievalPrompt.prompts));
  }

  return (
    <div className="space-y-4">
      <div
        role="status"
        className="space-y-2.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-xs"
      >
        <div className="flex items-center gap-2 text-sm font-black text-emerald-800 dark:text-emerald-200">
          <CheckCircle2 size={18} className="shrink-0" aria-hidden />
          <span>تمرین این مبحث با موفقیت گذرانده شد</span>
        </div>

        <p className="leading-6 text-emerald-900/90 dark:text-emerald-100/90">
          این مرحله به معنای تسلط دائمی نیست؛ مرور بعدی در روزهای آینده به تثبیت واقعی ساختار در حافظهٔ بلندمدت کمک می‌کند.
        </p>

        <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11.5px] font-bold text-emerald-800 dark:text-emerald-200 tabular-nums">
          <span>پاسخ‌های درست: {faNum(completion.correctCount)} تمرین</span>
          <span aria-hidden="true">·</span>
          <span>تنوع قالب‌ها: {faNum(completion.distinctFormats.length)} قالب</span>
          {completion.specialCaseRequired && (
            <>
              <span aria-hidden="true">·</span>
              <span>چرخهٔ مورد ویژه گذرانده شد</span>
            </>
          )}
        </div>
      </div>

      <form
        onSubmit={handleCheck}
        className="space-y-3 rounded-xl border border-border/80 bg-card p-4"
      >
        <div className="space-y-1">
          <h4 className="flex items-center gap-1.5 text-xs font-black text-foreground">
            <PenLine size={14} className="text-primary" aria-hidden />
            <span>تمرین بازیابی بعدی · {retrievalPrompt.titleFa}</span>
          </h4>
          <p className="text-xs leading-6 text-muted-foreground">
            {retrievalPrompt.instructionsFa}
          </p>
        </div>

        <div className="space-y-3">
          {retrievalPrompt.prompts.map((field) => {
            const feedback = results?.find((r) => r.fieldId === field.id);
            return (
              <div key={field.id} className="space-y-1.5">
                <label
                  htmlFor={`retrieval-${field.id}`}
                  className="block text-xs font-bold text-foreground"
                >
                  {field.labelFa}
                </label>
                <input
                  id={`retrieval-${field.id}`}
                  type="text"
                  dir="ltr"
                  value={inputs[field.id] ?? ""}
                  onChange={(e) => setInputs((prev) => ({ ...prev, [field.id]: e.target.value }))}
                  placeholder={field.placeholderEn}
                  className="font-en min-h-10 w-full rounded-lg border border-border bg-background px-3 py-2 text-left text-xs font-semibold text-foreground placeholder:text-muted-foreground/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                />
                {feedback && (
                  <ul className="space-y-1 rounded-lg border border-border/70 bg-muted/25 p-2.5 text-[11.5px]">
                    {feedback.checks.map((chk) => (
                      <li
                        key={chk.id}
                        className={cn(
                          "flex items-start gap-1.5 leading-5",
                          chk.passed
                            ? "text-emerald-700 dark:text-emerald-300"
                            : "text-amber-700 dark:text-amber-300",
                        )}
                      >
                        {chk.passed ? (
                          <CheckCircle2 size={13} className="mt-0.5 shrink-0" aria-hidden />
                        ) : (
                          <Info size={13} className="mt-0.5 shrink-0" aria-hidden />
                        )}
                        <span>
                          <strong className="font-bold">{chk.labelFa}:</strong> {chk.feedbackFa}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>

        {results?.[0]?.disclaimerFa && (
          <p className="text-[11px] leading-5 text-muted-foreground">{results[0].disclaimerFa}</p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={onRestart}
            className="min-h-10 shrink-0 gap-1.5 whitespace-nowrap rounded-lg px-3.5 text-xs font-bold sm:h-9 sm:min-h-0"
          >
            <RotateCcw size={13} aria-hidden />
            <span>تکرار تمرین از ابتدا</span>
          </Button>
          <Button
            type="submit"
            size="sm"
            className="min-h-10 shrink-0 gap-1.5 whitespace-nowrap rounded-lg px-4 text-xs font-black sm:h-9 sm:min-h-0"
          >
            <CheckCheck size={14} aria-hidden />
            <span>بررسی ساختاری جمله‌ها</span>
          </Button>
        </div>
      </form>
    </div>
  );
}
