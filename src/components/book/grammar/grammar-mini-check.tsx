"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeft, CheckCircle2, CircleCheck, ClipboardList, FileText, Info, Repeat, RotateCcw, Target,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { faNum } from "@/lib/class-store";
import { useBook, useBookData } from "@/lib/book-context";
import { getGrammarPracticeTopic } from "@/lib/grammar-practice/registry";
import { requestView } from "@/lib/nav-store";
import { setViewIntent } from "@/lib/view-intent";
import type { GrammarLesson } from "@/data/types";
import { SpeakButton } from "../speak-button";
import { buildGrammarPracticeSet, countGrammarQuizQuestions } from "./grammar-quiz-matcher";
import { GrammarPracticePanel } from "./practice/grammar-practice-panel";

export function GrammarMiniCheck({
  lesson, isCompleted, onToggleCompleted,
}: {
  lesson: GrammarLesson; isCompleted: boolean; onToggleCompleted: () => void;
}) {
  const { bookId } = useBook();
  const data = useBookData();
  const registeredTopic = useMemo(() => (bookId ? getGrammarPracticeTopic(bookId, lesson.id) : undefined), [bookId, lesson.id]);
  const practiceItems = useMemo(() => (registeredTopic ? [] : buildGrammarPracticeSet(lesson, data.quiz.seed, 3)), [registeredTopic, lesson, data.quiz.seed]);
  const totalGrammarQuizCount = useMemo(() => countGrammarQuizQuestions(data.quiz.seed), [data.quiz.seed]);

  const [stepIdx, setStepIdx] = useState(0);
  const [pickedIdx, setPickedIdx] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);

  const safeIdx = stepIdx < practiceItems.length ? stepIdx : 0;
  const current = practiceItems[safeIdx] ?? null;
  const isCorrect = current !== null && pickedIdx === current.answerIndex;
  const hasNext = safeIdx < practiceItems.length - 1;

  function handlePick(idx: number) {
    if (!current || pickedIdx !== null) return;
    setPickedIdx(idx);
    if (idx === current.answerIndex) setCorrectCount((c) => c + 1);
  }

  function handleNextOrRestart() {
    if (hasNext) { setStepIdx((i) => i + 1); setPickedIdx(null); return; }
    setStepIdx(0); setPickedIdx(null); setCorrectCount(0);
  }

  function openGrammarQuiz() {
    setViewIntent({ view: "quiz", action: "category", category: "grammar" });
    requestView("quiz");
  }

  return (
    <div className="mt-6 space-y-5 border-t border-border/60 pt-6" data-grammar-mini-check="true">
      {registeredTopic ? (
        <GrammarPracticePanel topic={registeredTopic} omitAnchorId />
      ) : current && (
        <section className="space-y-3.5 rounded-2xl border border-border/70 bg-muted/15 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-3">
            <div className="flex flex-wrap items-center gap-1.5 text-[13.5px] font-black text-foreground">
              <Target size={15} className="text-primary" aria-hidden />
              <span>{current.source === "quiz-seed" ? "خودآزمایی امتحانی این درس" : "خودآزمایی سریع این درسنامه"}</span>
              <span className="text-xs font-semibold text-muted-foreground tabular-nums">
                · سؤال {faNum(safeIdx + 1)} از {faNum(practiceItems.length)}
              </span>
            </div>
            {pickedIdx !== null && (
              <span role="status" className={cn("inline-flex items-center gap-1 text-xs font-bold", isCorrect ? "text-emerald-700 dark:text-emerald-300" : "text-amber-700 dark:text-amber-300")}>
                {isCorrect ? <CheckCircle2 size={14} aria-hidden /> : <RotateCcw size={13} aria-hidden />}
                <span>{isCorrect ? "پاسخ درست است" : "پاسخ صحیح مشخص شد"}</span>
              </span>
            )}
          </div>

          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2.5" dir="ltr">
              <p className="font-en text-left text-[15px] font-bold leading-7 text-foreground">{current.promptEn}</p>
              {pickedIdx !== null && <SpeakButton text={current.fullSentenceEn} />}
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" dir="ltr">
              {current.options.map((opt, idx) => {
                const selected = pickedIdx === idx;
                const isAnswer = idx === current.answerIndex;
                const showCorrect = pickedIdx !== null && isAnswer;
                return (
                  <button
                    key={`${current.id}-${idx}`} type="button" onClick={() => handlePick(idx)} disabled={pickedIdx !== null}
                    className={cn(
                      "font-en min-h-11 rounded-xl border px-3.5 py-2 text-left text-[13.5px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:min-h-10",
                      showCorrect && "border-emerald-500/70 bg-emerald-500/12 text-emerald-800 dark:text-emerald-200",
                      selected && !isAnswer && "border-amber-500/70 bg-amber-500/12 text-amber-800 dark:text-amber-200",
                      pickedIdx === null && "border-border/70 bg-card text-foreground hover:border-primary/50 hover:bg-primary/5",
                      pickedIdx !== null && !showCorrect && !selected && "border-border/50 bg-card/50 text-muted-foreground opacity-70",
                    )}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {pickedIdx !== null && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-3">
                {current.explanationFa ? (
                  <p className="flex flex-1 items-start gap-2 text-[13.5px] leading-7 text-muted-foreground">
                    <Info size={14} className="mt-1.5 shrink-0 text-primary" aria-hidden />
                    <span>{current.explanationFa}</span>
                  </p>
                ) : (
                  <span className="text-xs font-semibold text-muted-foreground tabular-nums">
                    امتیاز این راند: {faNum(correctCount)} از {faNum(safeIdx + 1)}
                  </span>
                )}
                <Button type="button" size="sm" variant="outline" onClick={handleNextOrRestart} className="min-h-10 shrink-0 gap-1.5 whitespace-nowrap rounded-lg px-3.5 text-xs font-bold sm:h-9 sm:min-h-0">
                  {hasNext ? <><span>سؤال بعدی</span><ArrowLeft size={13} aria-hidden /></> : <><RotateCcw size={12} aria-hidden /><span>تکرار تمرین ({faNum(correctCount)}/{faNum(practiceItems.length)})</span></>}
                </Button>
              </div>
            )}
          </div>
        </section>
      )}

      <footer data-grammar-study-actions="true" className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
        <Button
          type="button" variant={isCompleted ? "default" : "outline"} size="sm" onClick={onToggleCompleted}
          className={cn("min-h-11 shrink-0 gap-1.5 whitespace-nowrap rounded-xl px-4 text-xs font-black sm:min-h-9", isCompleted && "bg-emerald-600 text-white hover:bg-emerald-700")}
        >
          {isCompleted ? <CheckCircle2 size={15} aria-hidden /> : <CircleCheck size={15} aria-hidden />}
          <span>{isCompleted ? "مطالعه شد" : "این درسنامه را یاد گرفتم"}</span>
        </Button>

        <div className="flex flex-wrap items-center gap-1 text-xs">
          {totalGrammarQuizCount > 0 && (
            <button type="button" onClick={openGrammarQuiz} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 font-bold text-foreground transition-colors hover:bg-muted/70 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 tabular-nums sm:min-h-9">
              <ClipboardList size={14} className="text-primary" aria-hidden />
              <span>آزمون گرامر ({faNum(totalGrammarQuizCount)})</span>
            </button>
          )}
          <button type="button" onClick={() => requestView("verbs")} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 font-bold text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:min-h-9">
            <Repeat size={14} className="text-primary" aria-hidden />
            <span>افعال بی‌قاعده</span>
          </button>
          <button type="button" onClick={() => requestView("texts")} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 font-bold text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:min-h-9">
            <FileText size={14} aria-hidden />
            <span>تمرین در متن‌ها</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
