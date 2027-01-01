"use client";

/**
 * challenge-view — هدر مرحله، نوار یادگارهای فعال، صفحهٔ نتیجه و سوییچر چالش‌ها.
 * شکسته شده از فایل ۴۶۱ خطی به ۳ ماژول اتمیک زیر ۱۶۰ خط (قدم ۲-۲).
 */

import { CheckCircle2, Compass, Pause, Play, ShieldCheck, Star, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { VoiceSpeed } from "@/lib/voice-store";
import { GameShell } from "../kit/game-shell";
import { GameExitGuard } from "../kit/exit-guard";
import { TutorialOverlay } from "../kit/tutorial-overlay";
import { toggleSoundMuted } from "../kit/sound-engine";
import { faNum } from "../shared";
import { BossStage } from "./challenges/boss-stage";
import { QuizListeningStage } from "./challenges/quiz-listening-stage";
import { SpellMatchStage } from "./challenges/spell-match-stage";
import { getRelicMeta } from "./relics";
import { TUTORIAL_STEPS } from "./setup-panel";
import { StageResultView } from "./stage-result-view";
import {
  GAME_KEY, STAGE_META,
  type ChallengeState, type MatchCard, type Phase, type RelicId,
} from "./types";

export interface ChallengeViewProps {
  challenge: ChallengeState;
  activeRelics?: RelicId[];
  isRecord: boolean;
  totalStars: number;
  paused: boolean;
  togglePause: () => void;
  muted: boolean;
  setMuted: (muted: boolean) => void;
  liveMsg: string;
  speed: VoiceSpeed;
  exitAsk: boolean;
  setExitAsk: (open: boolean) => void;
  tutorialOpen: boolean;
  handleHelp: () => void;
  handleTutorialOpenChange: (open: boolean) => void;
  answerQuiz: (choice: number) => void;
  answerListen: (choice: number) => void;
  placeTile: (tileId: number) => void;
  pullTile: (slotIdx: number) => void;
  tapCard: (card: MatchCard) => void;
  useStageHint: () => void;
  setChallenge: (value: ChallengeState | null) => void;
  startStage: (idx: number) => void;
  backToMap: () => void;
  confirmExitToMap: () => void;
  resume: () => void;
  setPhase: (phase: Phase) => void;
}

export function ChallengeView(props: ChallengeViewProps) {
  const { challenge, activeRelics = [], isRecord, totalStars, paused, muted, liveMsg, speed } = props;
  const meta = STAGE_META[challenge.type];
  const TypeIcon = meta.icon;

  if (challenge.resultStars !== null) {
    return (
      <StageResultView
        challenge={challenge}
        isRecord={isRecord}
        liveMsg={liveMsg}
        tutorialOpen={props.tutorialOpen}
        handleTutorialOpenChange={props.handleTutorialOpenChange}
        startStage={props.startStage}
        backToMap={props.backToMap}
        setChallenge={props.setChallenge}
        setPhase={props.setPhase}
      />
    );
  }

  const spellTotal = challenge.spellQueue?.length ?? 0;
  const bossWave = challenge.boss?.wave ?? 0;
  const stageTotal = challenge.type === 4 ? 3 : challenge.type === 0 ? challenge.questions.length : challenge.type === 1 ? challenge.word.length : challenge.type === 2 ? challenge.cards.length : 1;
  const stageDone = challenge.type === 4 ? bossWave : challenge.type === 0 ? challenge.qIdx + (challenge.picked !== null ? 1 : 0) : challenge.type === 1 ? challenge.slots.filter((s) => s !== null).length : challenge.type === 2 ? challenge.matchedIds.length : challenge.picked !== null ? 1 : 0;
  const stagePct = Math.min(100, Math.round((stageDone / Math.max(stageTotal, 1)) * 100));
  const stageStep = challenge.type === 4
    ? `موج ${faNum(bossWave + 1)} از ${faNum(3)}`
    : challenge.type === 0
      ? `سؤال ${faNum(challenge.qIdx + 1)} از ${faNum(challenge.questions.length)}`
      : challenge.type === 1
        ? spellTotal > 1
          ? `واژهٔ ${faNum((challenge.spellIdx ?? 0) + 1)} از ${faNum(spellTotal)}`
          : `حرف ${faNum(challenge.slots.filter((s) => s !== null).length)} از ${faNum(challenge.word.length)}`
        : challenge.type === 2
          ? `جفت ${faNum(challenge.matchedIds.length / 2)} از ${faNum(challenge.cards.length / 2)}`
          : `۱ سؤال`;
  const hasShieldRelic = activeRelics.includes("shield_charm");
  const hasHintRelic = activeRelics.includes("hint_compass");

  return (
    <>
      <GameShell
        title={`مرحلهٔ ${faNum(challenge.idx + 1)} — ${meta.label}`}
        icon={<TypeIcon size={18} />}
        stats={
          <>
            {hasShieldRelic && (
              <Badge variant="outline" className={cn("gap-1 text-[11px]", challenge.shieldUsed ? "opacity-45 line-through" : "border-sky-500/40 text-sky-600 dark:text-sky-400")}>
                <ShieldCheck size={11} />{challenge.shieldUsed ? "سپر مصرف شد" : "سپر فعال"}
              </Badge>
            )}
            <Badge variant="outline" className={cn("gap-1.5 text-[11px]", challenge.errors > 0 && "border-destructive/40 text-destructive")}>
              <XCircle size={11} />{faNum(challenge.errors)} خطا
            </Badge>
            <Badge variant="secondary" className="gap-1.5 text-[11px]">
              <Star size={11} className="fill-amber-400 text-amber-500" />{faNum(totalStars)} ستاره
            </Badge>
            <Badge variant="secondary" className="gap-1.5 text-[11px]">
              <CheckCircle2 size={11} className="text-primary" />{stageStep}
            </Badge>
          </>
        }
        liveMsg={liveMsg}
        progress={
          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-gradient-to-l from-primary to-emerald-400 transition-all duration-500" style={{ width: `${stagePct}%` }} />
          </div>
        }
        paused={paused}
        onPauseToggle={props.togglePause}
        muted={muted}
        onMuteToggle={() => props.setMuted(toggleSoundMuted())}
        onHelp={props.handleHelp}
        onExit={() => props.setExitAsk(true)}
        exitLabel="نقشه"
      >
        <div className="relative">
          <div className={cn("space-y-4", paused && "pointer-events-none blur-sm")} aria-hidden={paused}>
            {(activeRelics.length > 0 || hasHintRelic) && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {activeRelics.map((id) => {
                    const r = getRelicMeta(id);
                    return r ? (
                      <span key={id} className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold", r.badgeClass)}>
                        <span aria-hidden>{r.emoji}</span>{r.nameFa}
                      </span>
                    ) : null;
                  })}
                </div>
                {hasHintRelic && (
                  <Button
                    type="button"
                    size="sm"
                    variant={challenge.hintUsed ? "ghost" : "outline"}
                    disabled={Boolean(challenge.hintUsed) || paused || challenge.picked !== null}
                    onClick={props.useStageHint}
                    className={cn("min-h-10 gap-1.5 text-xs font-bold", !challenge.hintUsed && "border-amber-500/50 text-amber-700 hover:bg-amber-500/10 dark:text-amber-300")}
                  >
                    <Compass size={15} aria-hidden />
                    {challenge.hintUsed ? "سرنخ مصرف شد" : "سرنخ رایگان قطب‌نما"}
                  </Button>
                )}
              </div>
            )}
            {(challenge.type === 0 || challenge.type === 3) && <QuizListeningStage challenge={challenge} speed={speed} answerQuiz={props.answerQuiz} answerListen={props.answerListen} />}
            {(challenge.type === 1 || challenge.type === 2) && <SpellMatchStage challenge={challenge} placeTile={props.placeTile} pullTile={props.pullTile} tapCard={props.tapCard} />}
            {challenge.type === 4 && <BossStage challenge={challenge} speed={speed} answerQuiz={props.answerQuiz} answerListen={props.answerListen} tapCard={props.tapCard} />}
          </div>
          {paused && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-2xl bg-background/80 backdrop-blur-sm">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/15 text-primary"><Pause size={26} /></span>
              <p className="text-sm font-black">بازی متوقف شد</p>
              <Button onClick={props.resume} className="h-11 gap-2"><Play size={16} />ادامهٔ بازی</Button>
            </div>
          )}
        </div>
      </GameShell>
      <GameExitGuard open={props.exitAsk} onOpenChange={props.setExitAsk} onConfirm={props.confirmExitToMap} title="مرحله را رها کنم؟ 🗺️" description="مرحلهٔ فعال هنوز تمام نشده — با برگشتن به نقشه، پیشرفت این دور از دست می‌رود و مرحله از اول شروع می‌شود." confirmLabel="آره، برو به نقشه" cancelLabel="نه، ادامه می‌دهم" />
      <TutorialOverlay game={GAME_KEY} steps={TUTORIAL_STEPS} open={props.tutorialOpen} onOpenChange={props.handleTutorialOpenChange} />
    </>
  );
}
