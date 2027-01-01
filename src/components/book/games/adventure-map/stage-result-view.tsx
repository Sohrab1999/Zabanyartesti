"use client";

/**
 * stage-result-view — نمای پایان هر مرحله از «نقشه ماجراجویی» با دکمه‌های دقیق میان‌کمپین،
 * پاداش XP و بنر جشن بازشدن جایگاه یادگار جدید در مراحل ۳ و ۶ (فاز ۱ نسل دوم).
 */

import { ArrowLeft, Map, PartyPopper, Sparkles, Timer, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ResultScreen } from "../kit/result-screen";
import { TutorialOverlay } from "../kit/tutorial-overlay";
import { playSound } from "../kit/sound-engine";
import { faNum, fmtTime } from "../shared";
import { TUTORIAL_STEPS } from "./setup-panel";
import { GAME_KEY, TOTAL_STAGES, type ChallengeState, type Phase } from "./types";

export interface StageResultViewProps {
  challenge: ChallengeState;
  isRecord: boolean;
  liveMsg: string;
  tutorialOpen: boolean;
  handleTutorialOpenChange: (open: boolean) => void;
  startStage: (idx: number) => void;
  backToMap: () => void;
  setChallenge: (value: ChallengeState | null) => void;
  setPhase: (phase: Phase) => void;
}

export function StageResultView({
  challenge,
  isRecord,
  liveMsg,
  tutorialOpen,
  handleTutorialOpenChange,
  startStage,
  backToMap,
  setChallenge,
  setPhase,
}: StageResultViewProps) {
  const stars = challenge.resultStars ?? 1;
  const isLastStage = challenge.idx >= TOTAL_STAGES - 1;
  const title =
    stars === 3
      ? "بی‌نقص! بدون حتی یک خطا"
      : stars === 2
        ? "خیلی خوب — فقط یک خطا"
        : "مرحله تمام شد — گرهٔ بعدی باز شد!";

  const thirdStat =
    challenge.xpAwarded && challenge.xpAwarded > 0
      ? {
          label: "امتیاز مرحله",
          value: `+${faNum(challenge.xpAwarded)} XP`,
          icon: <Sparkles size={16} className="text-amber-500" />,
        }
      : {
          label: "زمان مرحله",
          value: fmtTime(challenge.timeSecs),
          icon: <Timer size={16} className="text-teal-500" />,
        };

  const unlockBanner = challenge.unlockedRelicSlot ? (
    <div
      role="status"
      className="flex w-full items-center justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-right"
    >
      <div className="flex items-start gap-2.5">
        <Sparkles size={18} className="mt-0.5 shrink-0 text-amber-500" aria-hidden />
        <div className="space-y-0.5">
          <p className="text-xs font-black text-amber-700 dark:text-amber-300">
            جایگاه یادگار جدید باز شد!
          </p>
          <p className="text-xs text-muted-foreground">
            اکنون می‌توانی هم‌زمان {faNum(challenge.unlockedRelicSlot)} یادگار کمکی روی نقشه فعال
            کنی.
          </p>
        </div>
      </div>
      <Button size="sm" variant="outline" className="shrink-0" onClick={backToMap}>
        انتخاب یادگار
      </Button>
    </div>
  ) : null;

  return (
    <>
      <ResultScreen
        gameName="نقشه ماجراجویی"
        title={title}
        stars={stars}
        isRecord={isRecord}
        errorCount={challenge.errors}
        reviewItems={challenge.missed}
        banner={unlockBanner}
        stats={[
          {
            label: "مرحله",
            value: `${faNum(challenge.idx + 1)} از ${faNum(TOTAL_STAGES)}`,
            icon: <Map size={16} className="text-primary" />,
          },
          {
            label: "خطا",
            value: faNum(challenge.errors),
            icon: <XCircle size={16} className="text-destructive" />,
          },
          thirdStat,
        ]}
        onReplay={
          isLastStage
            ? () => {
                playSound("click");
                setChallenge(null);
                setPhase("done");
              }
            : () => startStage(challenge.idx + 1)
        }
        replayLabel={isLastStage ? "مراسم پایان" : `مرحلهٔ ${faNum(challenge.idx + 2)}`}
        replayIcon={
          isLastStage ? (
            <PartyPopper size={16} aria-hidden />
          ) : (
            <ArrowLeft size={16} aria-hidden />
          )
        }
        secondaryReplay={{
          label: "تکرار همین مرحله",
          onClick: () => startStage(challenge.idx),
        }}
        onExit={backToMap}
        exitLabel="بازگشت به نقشه"
        exitIcon={<Map size={16} aria-hidden />}
        hideNextGame={!isLastStage}
      />
      <p role="status" aria-live="polite" className="sr-only">
        {liveMsg}
      </p>
      <TutorialOverlay
        game={GAME_KEY}
        steps={TUTORIAL_STEPS}
        open={tutorialOpen}
        onOpenChange={handleTutorialOpenChange}
      />
    </>
  );
}
