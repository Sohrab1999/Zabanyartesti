"use client";

/**
 * quiz-listening-stage — زیرکامپوننت اتمیک مراحل چهارگزینه‌ای (type 0) و شنیداری (type 3)
 * در نقشه ماجراجویی، مجهز به تصویر سرنخ/پاداش واژه (VocabIllustration).
 */

import { CheckCircle2, Volume2, XCircle } from "lucide-react";
import { VocabIllustration } from "@/components/book/atlas/vocab-illustration";
import { speak } from "@/lib/speak";
import type { VoiceSpeed } from "@/lib/voice-store";
import { cn } from "@/lib/utils";
import { faNum } from "../../shared";
import type { ChallengeState } from "../types";

export interface QuizListeningStageProps {
  challenge: ChallengeState;
  speed: VoiceSpeed;
  answerQuiz: (choice: number) => void;
  answerListen: (choice: number) => void;
}

export function QuizListeningStage({
  challenge,
  speed,
  answerQuiz,
  answerListen,
}: QuizListeningStageProps) {
  if (challenge.type === 0 && challenge.questions[challenge.qIdx]) {
    const q = challenge.questions[challenge.qIdx];
    const locked = challenge.picked !== null;
    const correctMeaning = q.options[q.answer];

    return (
      <div className="space-y-4">
        <div className="flex flex-col items-center gap-3 rounded-xl border bg-muted/40 p-5 text-center sm:flex-row sm:justify-between sm:text-right">
          <div className="space-y-1.5">
            <p className="text-[11px] text-muted-foreground">
              سؤال {faNum(challenge.qIdx + 1)} از {faNum(challenge.questions.length)} — معنی این واژه چیست؟
            </p>
            <div className="flex items-center justify-center gap-2 sm:justify-start">
              <p dir="ltr" className="font-en text-2xl font-black">{q.word}</p>
              <button
                type="button"
                onClick={() => speak(q.word, { speed })}
                aria-label="پخش تلفظ واژه"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary/15 text-primary transition-transform hover:scale-105 active:scale-95"
              >
                <Volume2 size={15} />
              </button>
            </div>
          </div>
          <VocabIllustration
            word={q.word}
            meaningFa={locked ? correctMeaning : undefined}
            size="md"
            className="mx-auto sm:mx-0"
          />
        </div>

        <div className="grid gap-2">
          {q.options.map((opt, oi) => {
            const isCorrect = oi === q.answer;
            const isPicked = challenge.picked === oi;
            const isEliminated = (challenge.eliminatedOptions ?? []).includes(oi);
            return (
              <button
                key={`opt-${oi}`}
                type="button"
                disabled={locked || isEliminated}
                onClick={() => answerQuiz(oi)}
                aria-pressed={isPicked}
                className={cn(
                  "flex min-h-11 items-center justify-between gap-2 rounded-xl border-2 px-4 py-2.5 text-right text-[13px] font-bold transition-all",
                  !locked && !isEliminated && "border-border bg-card hover:border-primary/50 hover:bg-muted/60",
                  !locked && isEliminated && "border-dashed border-muted-foreground/30 bg-muted/40 text-muted-foreground/50 line-through",
                  locked && isCorrect && "border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
                  locked && isPicked && !isCorrect && "border-destructive bg-destructive/10",
                  locked && !isCorrect && !isPicked && "opacity-50",
                )}
              >
                <span>{opt}</span>
                {locked && isCorrect && <CheckCircle2 size={16} className="shrink-0 text-emerald-600 dark:text-emerald-400" />}
                {locked && isPicked && !isCorrect && <XCircle size={16} className="shrink-0 text-destructive" />}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (challenge.type === 3 && challenge.questions[0]) {
    const q = challenge.questions[0];
    const win = challenge.picked !== null;
    const correctMeaning = q.options[q.answer];

    return (
      <div className="space-y-4">
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border bg-muted/40 p-6 text-center">
          <p className="text-[11px] text-muted-foreground">گوش کن و معنی درست را پیدا کن</p>
          <div className="flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => speak(challenge.word, { speed })}
              aria-label="پخش دوبارهٔ تلفظ"
              className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30 transition-transform hover:scale-105 active:scale-95"
            >
              <Volume2 size={26} />
            </button>
            {win && <VocabIllustration word={challenge.word} meaningFa={correctMeaning} size="md" />}
          </div>
        </div>

        <div className="grid gap-2">
          {q.options.map((opt, oi) => {
            const isCorrect = oi === q.answer;
            const said = challenge.saidIds.includes(oi);
            return (
              <button
                key={`lopt-${oi}`}
                type="button"
                disabled={said || win}
                onClick={() => answerListen(oi)}
                className={cn(
                  "min-h-11 rounded-xl border-2 px-4 py-2.5 text-right text-[13px] font-bold transition-all",
                  !said && !win && "border-border bg-card hover:border-primary/50 hover:bg-muted/60",
                  win && isCorrect && "border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
                  said && !isCorrect && "border-destructive/50 bg-destructive/5 text-destructive/70 line-through",
                  win && !isCorrect && !said && "opacity-50",
                )}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return null;
}
