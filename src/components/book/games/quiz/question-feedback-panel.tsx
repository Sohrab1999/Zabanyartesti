"use client";

import { Lightbulb, Loader2, Sparkles, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { VocabIllustration } from "../../atlas/vocab-illustration";
import { AI_FALLBACK_LABEL } from "../../ai/ai-pipeline";
import type { Question } from "./types";

export interface QuestionFeedbackPanelProps {
  current: Question;
  answerWord: string;
  aiExplanation: string | null;
  aiExplainFallback?: boolean;
  aiExplaining: boolean;
  bonusLoading: boolean;
  askAiExplanation: () => void;
  generateSimilar: (fromBonus: boolean) => void;
  nextAction: React.ReactNode;
}

export function QuestionFeedbackPanel({
  current,
  answerWord,
  aiExplanation,
  aiExplainFallback,
  aiExplaining,
  bonusLoading,
  askAiExplanation,
  generateSimilar,
  nextAction,
}: QuestionFeedbackPanelProps) {
  return (
    <div aria-live="polite" className="space-y-3 rise-in">
      {current.explanation?.trim() && (
        <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 text-[12.5px] leading-7">
          <p className="mb-1 flex items-center gap-1.5 text-[11.5px] font-black text-amber-800 dark:text-amber-300">
            <Lightbulb size={13} aria-hidden /> کلید تشریحی سؤال
          </p>
          <p className="text-foreground/95">{current.explanation}</p>
        </div>
      )}

      {current.category === "vocabulary" && answerWord && (
        <div className="flex items-center gap-2.5 rounded-xl border border-primary/25 bg-primary/5 px-3 py-2">
          <VocabIllustration word={answerWord} meaningFa={answerWord} size="xs" enableZoom />
          <div className="min-w-0 flex-1 text-right">
            <p className="text-[11px] font-bold text-muted-foreground">تصویر واژهٔ هدف:</p>
            <p dir="ltr" className="truncate font-en text-xs font-black text-primary">
              {answerWord}
            </p>
          </div>
        </div>
      )}

      {aiExplanation && (
        <div className="rounded-xl border border-accent/50 bg-accent/25 p-3 text-[12.5px] leading-7">
          <div className="mb-1 flex flex-wrap items-center gap-1.5 text-[11.5px] font-black text-accent-foreground">
            <Sparkles size={12} className="text-amber-500" aria-hidden />
            <span>توضیح هوشمند</span>
            {aiExplainFallback && (
              <span className="font-semibold text-muted-foreground">· {AI_FALLBACK_LABEL}</span>
            )}
          </div>
          {aiExplanation}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={askAiExplanation}
            disabled={aiExplaining}
            className="min-h-10 gap-1.5 text-[12px]"
          >
            {aiExplaining ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} className="text-amber-500" />}
            توضیح با هوش مصنوعی
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => generateSimilar(false)}
            disabled={bonusLoading}
            className="min-h-10 gap-1.5 text-[12px]"
          >
            {bonusLoading ? <Loader2 size={13} className="animate-spin" /> : <Wand2 size={13} className="text-teal-500" />}
            سؤال مشابه بساز
          </Button>
        </div>
        {nextAction}
      </div>
    </div>
  );
}
