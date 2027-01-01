"use client";

/**
 * question-dice-panel — کارت سؤال واژگانی با پاکسازی `DS_CLEAN_ZERO` (فاز ۳.۱):
 * متادیتای آرام تک‌خطی بدون بج، حذف موجودی تکراری (منتقل‌شده به کارت بازیکن فعال) و آیکون `Bot` به‌جای ایموجی.
 */

import { memo } from "react";
import { Bot, Dices } from "lucide-react";
import { SpeakButton } from "@/components/book/speak-button";
import type { QuizQuestionSeed } from "@/data/types";
import { cn } from "@/lib/utils";
import { SquashStretchBox } from "../juice/squash-stretch-box";
import { faNum } from "../shared";
import type { DiceModeOptionSummary } from "./dice-tactics";
import { formatQuestionSpeechText, hasSpeakableEnglish } from "./feedback-logic";
import { LoadedDicePanel } from "./loaded-dice-panel";
import { QuestionFeedbackBanner } from "./question-feedback-banner";
import { DICE_ICONS, type DiceChoiceMode, lessonLabel, type Player, type PlayerInventory } from "./types";

export interface QuestionDicePanelProps {
  question: QuizQuestionSeed;
  qNum: number;
  currentPlayer: Player;
  inventory: PlayerInventory;
  reveal: { picked: number; ok: boolean; byBot: boolean } | null;
  wrongFeedback: { key: number; explanation: string | null; delayMs: number } | null;
  diceFace: number | null;
  dicePop: number;
  diceMode: DiceChoiceMode;
  awaitingDiceChoice: boolean;
  diceChoiceCountdownMs: number | null;
  diceChoiceKey: number;
  diceOptions: readonly DiceModeOptionSummary[];
  botDecisionReason: string | null;
  paused: boolean;
  onSelectDiceMode: (mode: DiceChoiceMode) => void;
  onChooseDiceAndRoll: (mode: DiceChoiceMode) => void;
  onCancelPreselectedDice: () => void;
  onContinueAfterWrong: () => void;
  onAnswerHuman: (idx: number) => void;
}

export const CUBE_FACES: ReadonlyArray<{ n: number; t: string }> = [
  { n: 1, t: "translateZ(22px)" },
  { n: 2, t: "rotateY(90deg) translateZ(22px)" },
  { n: 3, t: "rotateY(180deg) translateZ(22px)" },
  { n: 4, t: "rotateY(-90deg) translateZ(22px)" },
  { n: 5, t: "rotateX(90deg) translateZ(22px)" },
  { n: 6, t: "rotateX(-90deg) translateZ(22px)" },
];

export function cubeTransform(face: number, turns: number): string {
  const rx = face === 5 ? -90 : face === 6 ? 90 : 0;
  const ry = face === 2 ? -90 : face === 3 ? -180 : face === 4 ? -270 : 0;
  return `rotateX(${rx}deg) rotateY(${ry + turns * 360}deg)`;
}

export const QuestionDicePanel = memo(function QuestionDicePanel({
  question: q, qNum, currentPlayer: cp, inventory: inv, reveal, wrongFeedback,
  diceFace, dicePop, diceMode, awaitingDiceChoice, diceChoiceCountdownMs, diceChoiceKey,
  diceOptions, botDecisionReason, paused, onSelectDiceMode, onChooseDiceAndRoll,
  onCancelPreselectedDice, onContinueAfterWrong, onAnswerHuman,
}: QuestionDicePanelProps) {
  const locked = reveal !== null || diceFace !== null || cp.isBot || paused;
  const canUseLoadedDice = !cp.isBot && inv.loadedDice > 0;
  const answerWord = q.options[q.answer] ?? "";
  const promptSpeech = formatQuestionSpeechText(q.text, reveal ? answerWord : undefined);
  const canSpeakPrompt = hasSpeakableEnglish(promptSpeech);

  return (
    <div className="space-y-3">
      <div className={cn("space-y-3 rounded-2xl border bg-card p-4 sm:p-5", reveal && !reveal.ok && "match-shake border-destructive/60")}>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <div className="flex flex-wrap items-center gap-1.5 font-semibold" data-testid="question-meta-line">
            <span>{lessonLabel(q.lesson)}</span>
            <span aria-hidden>·</span>
            <span className="text-amber-700 dark:text-amber-300">{q.level}</span>
            <span aria-hidden>·</span>
            <span>{q.category === "vocabulary" ? "واژگان" : "گرامر"}</span>
          </div>

          {cp.isBot && (
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
              <Bot size={14} className="shrink-0" aria-hidden />
              {botDecisionReason ?? (reveal ? "انتخاب ربات" : "ربات در حال تفکر…")}
            </span>
          )}
        </div>

        {canUseLoadedDice && (
          <LoadedDicePanel
            diceMode={diceMode} awaitingDiceChoice={awaitingDiceChoice} countdownMs={diceChoiceCountdownMs}
            countdownKey={diceChoiceKey} paused={paused} options={diceOptions}
            onSelectMode={onSelectDiceMode} onChooseAndRoll={onChooseDiceAndRoll} onCancelPreselect={onCancelPreselectedDice}
          />
        )}

        <div className="flex items-start justify-between gap-2.5">
          <p dir="ltr" className="min-w-0 flex-1 font-en text-sm font-bold leading-7 sm:text-[15px] sm:leading-8">{q.text}</p>
          {canSpeakPrompt && <SpeakButton text={promptSpeech} size="md" label="تلفظ متن سؤال" />}
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          {q.options.map((opt, i) => {
            const isPicked = reveal?.picked === i;
            const showCorrect = reveal !== null && i === q.answer;
            const showVocabSpeak = showCorrect && q.category === "vocabulary" && hasSpeakableEnglish(opt);
            return (
              <div key={`${qNum}-${i}`} className="flex items-center gap-1.5">
                <SquashStretchBox
                  className="min-w-0 flex-1"
                  triggerOnPress={!locked}
                  tier={showCorrect && isPicked ? "medium" : "small"}
                  pulseKey={isPicked ? `${qNum}-${i}-${reveal?.ok}` : undefined}
                >
                  <button
                    type="button"
                    onClick={() => onAnswerHuman(i)}
                    disabled={locked}
                    aria-label={`گزینهٔ ${faNum(i + 1)}`}
                    className={cn(
                      "flex min-h-11 w-full items-center gap-2 rounded-xl border bg-card px-3 py-2 text-right transition-all",
                      !locked && "hover:border-primary/50 hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                      showCorrect && "border-emerald-500/70 bg-emerald-500/10",
                      isPicked && !reveal?.ok && "border-destructive/60 bg-destructive/10",
                      reveal !== null && !showCorrect && !isPicked && "opacity-50",
                    )}
                  >
                    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-muted text-xs font-black">
                      {faNum(i + 1)}
                    </span>
                    <span dir="ltr" className="flex-1 font-en text-[13px] font-bold leading-6 sm:text-sm">{opt}</span>
                    {reveal?.byBot === true && isPicked && (
                      <span className="inline-flex shrink-0 items-center gap-1 text-xs font-black text-amber-700 dark:text-amber-300">
                        <Bot size={13} aria-hidden />
                        ربات
                      </span>
                    )}
                  </button>
                </SquashStretchBox>
                {showVocabSpeak && <SpeakButton text={opt} size="md" label={`تلفظ واژهٔ صحیح ${opt}`} />}
              </div>
            );
          })}
        </div>

        {wrongFeedback && (
          <QuestionFeedbackBanner
            feedbackKey={wrongFeedback.key}
            correctAnswer={answerWord}
            explanation={wrongFeedback.explanation}
            delayMs={wrongFeedback.delayMs}
            paused={paused}
            onContinue={onContinueAfterWrong}
          />
        )}
      </div>

      {diceFace !== null && (
        <div className="flex h-12 items-center justify-center gap-2">
          <span className="match-pop block" style={{ perspective: "180px" }}>
            <span
              className="relative block h-11 w-11 [transform-style:preserve-3d] transition-transform duration-100 ease-out will-change-transform motion-reduce:transition-none"
              style={{ transform: cubeTransform(diceFace, dicePop) }}
            >
              {CUBE_FACES.map(({ n, t }) => {
                const F = DICE_ICONS[n] ?? Dices;
                return (
                  <span
                    key={n}
                    style={{ transform: t }}
                    className="absolute inset-0 flex items-center justify-center rounded-[10px] border-2 border-primary/30 bg-primary/10 text-primary shadow-md shadow-primary/15 [backface-visibility:hidden]"
                  >
                    <F size={22} />
                  </span>
                );
              })}
            </span>
          </span>
        </div>
      )}
    </div>
  );
});
