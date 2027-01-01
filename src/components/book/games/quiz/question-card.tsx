"use client";

import { useRef, useState, type MouseEvent } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, ClipboardCheck, Flag, Hourglass, Star, Timer, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import type { WeeklyInfo } from "@/lib/weekly-store";
import { SpeakButton } from "../../speak-button";
import { ClickableEnText } from "../../word-lookup";
import { FloatingScoreLayer } from "../juice/floating-score-layer";
import { ScreenFlashOverlay } from "../juice/screen-flash-overlay";
import { SquashStretchBox } from "../juice/squash-stretch-box";
import { useTraumaShake } from "../juice/use-trauma-shake";
import { BonusCard } from "./bonus-card";
import { LETTERS } from "./constants";
import { fmtTime } from "./helpers";
import { QuizLiveScorecard } from "./live-scorecard";
import { QuizExitDialog, QuizFinishGuardDialog } from "./quiz-confirm-dialogs";
import { QuestionFeedbackPanel } from "./question-feedback-panel";
import type { QuizFeedbackOrigin } from "./quiz-actions";
import type { FeedbackMode, Mode, Question, SimilarBonus } from "./types";

export interface QuestionCardProps {
  current: Question; index: number; questions: Question[]; answers: (number | null)[];
  selected: number | null; shownLeft: number; elapsed: number; timed: number;
  mode: Mode; feedbackMode?: FeedbackMode; weekly: WeeklyInfo; correctCount: number; unansweredCount?: number;
  aiExplanation: string | null; aiExplainFallback?: boolean; aiExplaining: boolean;
  bonus: SimilarBonus | null; bonusLoading: boolean; bonusSelected: number | null; bonusRegen: number;
  setBonus: (b: SimilarBonus | null) => void; setBonusSelected: (i: number) => void;
  hasQStar: (id: string) => boolean; toggleQStar: (id: string) => void;
  chooseOption: (optIdx: number, origin?: QuizFeedbackOrigin) => void;
  nextQuestion: () => void; jumpToQuestion?: (targetIdx: number) => void;
  jumpToUnanswered?: () => void; onFinish?: () => void;
  askAiExplanation: () => void; generateSimilar: (fromBonus: boolean) => void; onReset?: () => void;
}

const MODE_LABELS: Record<Exclude<Mode, "normal">, string> = {
  review: "مرور اشتباهات", starred: "سؤال‌های ستاره‌دار", combined: "مرور ترکیبی", daily: "چالش روزانه", weekly: "چالش هفتگی",
};

export function QuestionCard(p: QuestionCardProps) {
  const { shakeTransform, popups } = useTraumaShake();
  const hudCounterRef = useRef<HTMLSpanElement | null>(null);
  const [exitOpen, setExitOpen] = useState(false);
  const [finishOpen, setFinishOpen] = useState(false);

  const isExam = p.feedbackMode === "exam";
  const answered = p.selected !== null;
  const revealFeedback = answered && !isExam;
  const optionLocked = revealFeedback || p.selected === -1;
  const answeredCount = p.answers.filter((a) => a !== null).length;
  const unansweredCount = p.unansweredCount ?? Math.max(0, p.questions.length - answeredCount);
  const answerWord = p.current.options[p.current.answer] ?? "";
  const isLastSlot = p.index + 1 >= p.questions.length;

  const handleOptionSelect = (optIdx: number, e: MouseEvent<HTMLButtonElement>) => {
    if (optionLocked) return;
    const rect = e.currentTarget.getBoundingClientRect(), hudRect = hudCounterRef.current?.getBoundingClientRect();
    p.chooseOption(optIdx, {
      originX: rect.left + rect.width / 2, originY: rect.top + rect.height / 2,
      targetX: hudRect ? hudRect.left + hudRect.width / 2 : undefined,
      targetY: hudRect ? hudRect.top + hudRect.height / 2 : undefined,
    });
  };

  const handleRequestExit = () => { if (!p.onReset) return; if (answeredCount > 0) setExitOpen(true); else p.onReset(); };
  const handleRequestFinish = () => { if (!p.onFinish) return p.nextQuestion(); if (unansweredCount > 0) setFinishOpen(true); else p.onFinish(); };
  const timerTone = p.selected === -1 ? "text-destructive" : p.shownLeft <= 5 ? "timer-urgent text-destructive" : p.shownLeft <= 10 ? "text-amber-600 dark:text-amber-400" : "text-primary";
  const levelTone = p.current.level === "کنکوری" ? "text-destructive" : p.current.level === "آموزشی" ? "text-primary" : "text-amber-700 dark:text-amber-300";

  return (
    <div className="mx-auto max-w-2xl rise-in lg:max-w-5xl lg:grid lg:grid-cols-[minmax(0,1fr)_280px] lg:items-start lg:gap-6">
      <FloatingScoreLayer popups={popups} />
      <ScreenFlashOverlay />
      <div className="min-w-0 space-y-4 will-change-transform" style={shakeTransform ? { transform: shakeTransform } : undefined}>
        <div className="flex items-center gap-2.5">
          {p.onReset && (
            <Button variant="ghost" size="sm" onClick={handleRequestExit} className="min-h-9 shrink-0 gap-1 px-2.5 text-[11.5px] font-bold text-muted-foreground hover:text-foreground">
              <ArrowRight size={14} aria-hidden /> خروج
            </Button>
          )}
          <Progress value={((p.index + 1) / p.questions.length) * 100} className="h-2 flex-1" />
          <span className="shrink-0 text-[12px] font-bold tabular-nums text-muted-foreground">
            سؤال {(p.index + 1).toLocaleString("fa-IR")} از {p.questions.length.toLocaleString("fa-IR")}
          </span>
          <span className={cn("inline-flex shrink-0 items-center gap-1 text-[11.5px] font-black tabular-nums", p.timed > 0 ? timerTone : "text-muted-foreground")}>
            {p.timed > 0 && p.selected === -1 ? <Hourglass size={12} aria-hidden /> : <Timer size={12} aria-hidden />}
            {p.timed > 0 ? (p.selected === -1 ? "وقت تمام" : `${p.shownLeft.toLocaleString("fa-IR")} ثانیه`) : fmtTime(p.elapsed)}
          </span>
        </div>

        {p.jumpToQuestion && p.questions.length > 1 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:hidden" role="navigation" aria-label="ناوبری سریع سؤال‌ها در موبایل">
            {p.questions.map((qq, i) => {
              const st = p.answers[i] == null ? "pending" : isExam ? "answered" : p.answers[i] === qq.answer ? "correct" : "wrong";
              return (
                <button key={qq.id ?? i} type="button" onClick={() => p.jumpToQuestion?.(i)} className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[11px] font-black tabular-nums transition-all", st === "correct" && "bg-primary/15 text-primary", st === "wrong" && "bg-destructive/15 text-destructive", st === "answered" && "bg-violet-500/20 text-violet-700 dark:text-violet-300", st === "pending" && "bg-muted text-muted-foreground", i === p.index && "ring-2 ring-primary")}>
                  {(i + 1).toLocaleString("fa-IR")}
                </button>
              );
            })}
          </div>
        )}

        {p.timed > 0 && (
          <div aria-hidden className="h-1 overflow-hidden rounded-full bg-muted">
            <div className={cn("h-full rounded-full transition-[width] duration-1000 ease-linear", p.selected === -1 ? "bg-destructive/60" : p.shownLeft <= 5 ? "bg-destructive" : p.shownLeft <= 10 ? "bg-amber-500" : "bg-primary")} style={{ width: `${Math.min(100, (p.shownLeft / p.timed) * 100)}%` }} />
          </div>
        )}

        <Card>
          <CardContent className="space-y-5 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/50 pb-3">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] font-semibold text-muted-foreground">
                {p.mode !== "normal" && (<><span className="font-black text-primary">{MODE_LABELS[p.mode]}{p.mode === "weekly" ? ` (هفتهٔ ${p.weekly.weekIndex.toLocaleString("fa-IR")})` : ""}</span><span aria-hidden>·</span></>)}
                <span className="font-bold text-foreground">{p.current.category === "grammar" ? "گرامر" : "واژگان"}</span>
                <span aria-hidden>·</span><span>{p.current.scope}</span><span aria-hidden>·</span>
                <span className={cn("font-bold", levelTone)}>سطح {p.current.level}</span>
              </div>
              <div className="flex items-center gap-2">
                {isExam ? (
                  <span className="inline-flex items-center gap-1 text-[11.5px] font-bold text-violet-700 dark:text-violet-300"><ClipboardCheck size={13} aria-hidden />شبیه‌ساز امتحان</span>
                ) : (
                  <span ref={hudCounterRef} className="inline-flex items-center gap-1 text-[12px] font-bold tabular-nums text-primary"><CheckCircle2 size={13} aria-hidden />{p.correctCount.toLocaleString("fa-IR")} صحیح</span>
                )}
                <button type="button" onClick={() => p.toggleQStar(p.current.id)} aria-label={p.hasQStar(p.current.id) ? "حذف ستاره سؤال" : "ستاره‌دار کردن این سؤال"} aria-pressed={p.hasQStar(p.current.id)} className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-all hover:scale-110 active:scale-95 sm:h-8 sm:w-8", p.hasQStar(p.current.id) ? "text-yellow-500" : "text-muted-foreground/60 hover:text-yellow-500")}>
                  <Star size={16} className={cn(p.hasQStar(p.current.id) && "fill-yellow-500 star-pop")} />
                </button>
              </div>
            </div>

            <div className="flex items-start justify-between gap-2 rounded-xl bg-muted/50 p-4">
              <div dir="ltr" className="font-en flex-1 text-left text-[15px] font-semibold leading-8">{revealFeedback ? <ClickableEnText text={p.current.text} /> : p.current.text}</div>
              <SpeakButton text={p.current.text} size="sm" />
            </div>

            <div role="radiogroup" aria-label={`گزینه‌های سؤال ${(p.index + 1).toLocaleString("fa-IR")}`} className="space-y-2.5">
              {p.current.options.map((opt, i) => {
                const isCorrect = i === p.current.answer, isChosen = i === p.selected;
                return (
                  <SquashStretchBox key={i} triggerOnPress={!optionLocked} tier={revealFeedback && isCorrect && isChosen ? "medium" : "small"} pulseKey={revealFeedback && isChosen ? `${p.index}-${isCorrect}` : undefined}>
                    <button type="button" role="radio" aria-checked={isChosen} disabled={optionLocked} onClick={(e) => handleOptionSelect(i, e)} className={cn("flex min-h-[52px] w-full cursor-pointer items-center gap-3 rounded-xl border p-3.5 text-right transition-all active:scale-[0.99] disabled:cursor-default", !optionLocked && "hover:border-primary/50 hover:bg-primary/5", isExam && isChosen && "border-violet-500 bg-violet-500/10 shadow-sm", revealFeedback && isCorrect && "border-primary bg-primary/10 shadow-sm", revealFeedback && isChosen && !isCorrect && "border-destructive bg-destructive/10", revealFeedback && !isChosen && !isCorrect && "opacity-55")}>
                      <span className={cn("inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg font-en text-[11px] font-black transition-colors", isExam && isChosen ? "bg-violet-600 text-white" : revealFeedback && isCorrect ? "bg-primary text-primary-foreground" : revealFeedback && isChosen && !isCorrect ? "bg-destructive text-destructive-foreground" : "bg-primary/10 text-primary")}>{LETTERS[i]}</span>
                      <span dir="ltr" className={cn("font-en flex-1 text-left text-[14.5px] leading-6", isExam && isChosen && "font-bold text-violet-700 dark:text-violet-300", revealFeedback && isCorrect && "font-bold text-primary", revealFeedback && isChosen && !isCorrect && "text-destructive")}>{opt}</span>
                      {revealFeedback && isCorrect && <CheckCircle2 size={17} className="shrink-0 text-primary" aria-hidden />}
                      {revealFeedback && isChosen && !isCorrect && <XCircle size={17} className="shrink-0 text-destructive" aria-hidden />}
                      {!revealFeedback && <kbd className="hidden h-5 min-w-5 shrink-0 items-center justify-center rounded-md border bg-muted/70 px-1 font-en text-[11px] font-bold text-muted-foreground sm:inline-flex">{i + 1}</kbd>}
                    </button>
                  </SquashStretchBox>
                );
              })}
            </div>

            {isExam && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/50 pt-3">
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" disabled={p.index === 0} onClick={() => p.jumpToQuestion?.(p.index - 1)} className="min-h-10 gap-1.5 text-[12px]"><ArrowRight size={14} aria-hidden />قبلی</Button>
                  {!isLastSlot && <Button variant="outline" size="sm" onClick={() => p.jumpToQuestion?.(p.index + 1)} className="min-h-10 gap-1.5 text-[12px]">بعدی<ArrowLeft size={14} aria-hidden /></Button>}
                </div>
                <Button onClick={handleRequestFinish} className="min-h-11 gap-2 px-5"><Flag size={15} aria-hidden />پایان و تصحیح آزمون</Button>
              </div>
            )}

            {revealFeedback && (
              <QuestionFeedbackPanel
                current={p.current} answerWord={answerWord} aiExplanation={p.aiExplanation} aiExplainFallback={p.aiExplainFallback}
                aiExplaining={p.aiExplaining} bonusLoading={p.bonusLoading} askAiExplanation={p.askAiExplanation} generateSimilar={p.generateSimilar}
                nextAction={
                  <Button onClick={isLastSlot && unansweredCount > 0 ? handleRequestFinish : p.nextQuestion} className="min-h-11 gap-2 px-5">
                    {isLastSlot ? (unansweredCount > 0 ? "بررسی و پایان" : "دیدن نتیجه") : "سؤال بعدی"}
                    <kbd className="hidden rounded-md border border-primary/30 bg-primary/10 px-1.5 py-0.5 font-en text-[11px] font-bold sm:inline">↵</kbd>
                    <ArrowLeft size={15} aria-hidden />
                  </Button>
                }
              />
            )}
          </CardContent>
        </Card>

        {revealFeedback && p.bonus && <BonusCard bonus={p.bonus} index={p.index} bonusSelected={p.bonusSelected} bonusLoading={p.bonusLoading} bonusRegen={p.bonusRegen} setBonus={p.setBonus} setBonusSelected={p.setBonusSelected} generateSimilar={p.generateSimilar} />}
      </div>

      <QuizLiveScorecard questions={p.questions} answers={p.answers} index={p.index} correctCount={p.correctCount} elapsed={p.elapsed} feedbackMode={p.feedbackMode} hasQStar={p.hasQStar} onSelectQuestion={p.jumpToQuestion} onRequestFinish={p.onFinish ? handleRequestFinish : undefined} />
      {p.onReset && <QuizExitDialog open={exitOpen} onOpenChange={setExitOpen} answeredCount={answeredCount} totalCount={p.questions.length} onConfirmExit={() => { setExitOpen(false); p.onReset?.(); }} />}
      {p.onFinish && <QuizFinishGuardDialog open={finishOpen} onOpenChange={setFinishOpen} unansweredCount={unansweredCount} onJumpUnanswered={() => { setFinishOpen(false); p.jumpToUnanswered?.(); }} onConfirmFinish={() => { setFinishOpen(false); p.onFinish?.(); }} />}
    </div>
  );
}
