"use client";

/**
 * stage-map — نمای نقشهٔ ۸گرهٔ مارپیچ همراه با انتخاب یادگار (`RelicPickerBar`) و نشانگر گره‌های ویژه
 * (قدم ۲-۳؛ کاهش از ۲۱۱ خط به زیر ۱۸۰ خط).
 */

import { CheckCircle2, Crown, Lock, Map, PartyPopper, RotateCcw, Sparkles, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { stopSpeaking } from "@/lib/speak";
import { GameShell } from "../kit/game-shell";
import { TutorialOverlay } from "../kit/tutorial-overlay";
import { playSound, toggleSoundMuted } from "../kit/sound-engine";
import { faNum } from "../shared";
import { RelicPickerBar } from "./relic-picker-bar";
import { TUTORIAL_STEPS } from "./setup-panel";
import { stageTypeAt } from "./helpers";
import type { RelicId } from "./relics";
import { GAME_KEY, STAGE_META, TOTAL_STAGES, type AdventureProgress, type Phase } from "./types";

export interface StageMapProps {
  progress: AdventureProgress;
  activeRelics: readonly RelicId[];
  onToggleRelic: (id: RelicId) => void;
  totalStars: number;
  doneCount: number;
  allDone: boolean;
  muted: boolean;
  setMuted: (muted: boolean) => void;
  handleHelp: () => void;
  tutorialOpen: boolean;
  handleTutorialOpenChange: (open: boolean) => void;
  startStage: (idx: number) => void;
  setPhase: (phase: Phase) => void;
}

export function StageMap({
  progress,
  activeRelics,
  onToggleRelic,
  totalStars,
  doneCount,
  allDone,
  muted,
  setMuted,
  handleHelp,
  tutorialOpen,
  handleTutorialOpenChange,
  startStage,
  setPhase,
}: StageMapProps) {
  const openIdx = progress.done.findIndex((d) => !d);
  const mapLive = allDone
    ? "ماجراجویی کامل شد — همهٔ گره‌ها روشن است 🎉"
    : openIdx >= 0
      ? `مرحلهٔ ${faNum(openIdx + 1)} باز است — گرهٔ روشن نقشه را بزن`
      : "";

  return (
    <>
      <GameShell
        title="نقشهٔ ماجراجویی"
        icon={<Map size={18} />}
        stats={
          <>
            <Badge variant="secondary" className="gap-1.5 text-[11px]">
              <Star size={11} className="fill-amber-400 text-amber-500" />
              {faNum(totalStars)} ستاره
            </Badge>
            <Badge variant="secondary" className="gap-1.5 text-[11px]">
              <CheckCircle2 size={11} className="text-primary" />
              {allDone ? "کامل شد 🎉" : `مرحلهٔ فعلی: ${faNum(openIdx + 1)}`}
            </Badge>
          </>
        }
        liveMsg={mapLive}
        progress={
          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-gradient-to-l from-primary to-emerald-400 transition-all duration-500"
              style={{ width: `${(doneCount / TOTAL_STAGES) * 100}%` }}
            />
          </div>
        }
        muted={muted}
        onMuteToggle={() => setMuted(toggleSoundMuted())}
        onHelp={handleHelp}
        onExit={() => {
          stopSpeaking();
          setPhase("setup");
        }}
        exitLabel="تنظیمات"
      >
        <div className="space-y-4">
          <RelicPickerBar
            activeRelics={activeRelics}
            doneCount={doneCount}
            onToggleRelic={onToggleRelic}
          />

          <div role="group" aria-label="گره‌های ماجراجویی" className="relative rounded-2xl border bg-card/60 p-4">
            <div aria-hidden className="absolute inset-y-6 left-1/2 -translate-x-1/2 border-r-2 border-dashed border-primary/25" />
            <div className="relative space-y-6">
              {progress.done.map((isDone, i) => {
                const meta = STAGE_META[stageTypeAt(progress, i)];
                const TypeIcon = meta.icon;
                const isOpen = i === openIdx;
                const stars = progress.stars[i] ?? 0;
                const isBossNode = i === TOTAL_STAGES - 1;
                const isMilestone = i === 2 || i === 5;
                return (
                  <div key={`node-${i}`} className={cn("flex w-1/2 flex-col items-center gap-1.5", i % 2 === 1 && "ms-auto")}>
                    {isOpen || isDone ? (
                      <button
                        type="button"
                        onClick={() => startStage(i)}
                        aria-label={
                          isOpen
                            ? `مرحلهٔ ${faNum(i + 1)} — ${meta.label} — شروع`
                            : `مرحلهٔ ${faNum(i + 1)} — ${meta.label} — بازپخش (${faNum(stars)} ستاره از ۳)`
                        }
                        className="group relative flex flex-col items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 rounded-full"
                      >
                        <span
                          className={cn(
                            "flex h-16 w-16 items-center justify-center rounded-full border-2 transition-transform group-hover:scale-105 group-active:scale-95",
                            isOpen
                              ? "border-primary bg-primary text-primary-foreground shadow-lg shadow-primary/30"
                              : "border-amber-500/60 bg-amber-500/10 text-amber-600 hover:border-amber-500 hover:bg-amber-500/20 dark:text-amber-400",
                            isBossNode && "ring-4 ring-amber-400/40",
                          )}
                        >
                          <TypeIcon size={isOpen ? 24 : 22} />
                        </span>
                      </button>
                    ) : (
                      <span className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-border bg-muted text-muted-foreground/60">
                        <TypeIcon size={22} />
                      </span>
                    )}
                    <span className={cn("flex items-center gap-1 text-[11px] font-black", isDone ? "text-amber-600 dark:text-amber-400" : isOpen ? "text-primary" : "text-muted-foreground")}>
                      {isBossNode && <Crown size={11} className="text-amber-500" />}
                      مرحلهٔ {faNum(i + 1)}
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      {meta.label} {isMilestone ? "• بازگشایی اسلات یادگار" : isBossNode ? "• ۳ موج ترکیبی" : ""}
                    </span>
                    {isDone ? (
                      <div className="flex flex-col items-center gap-0.5">
                        <span className="flex gap-0.5" aria-label={`${faNum(stars)} ستاره از ۳`}>
                          {[0, 1, 2].map((s) => (
                            <Star key={`st-${i}-${s}`} size={11} className={s < stars ? "fill-amber-400 text-amber-500" : "text-muted-foreground/25"} />
                          ))}
                        </span>
                        <span className="flex items-center gap-1 text-[10px] font-bold text-amber-600/90 dark:text-amber-400/90">
                          <RotateCcw size={10} />
                          {stars < 3 ? "بازپخش برای ۳ ستاره" : "بازپخش"}
                        </span>
                      </div>
                    ) : isOpen ? (
                      <span className="flex items-center gap-1 text-[10px] font-bold text-primary"><Sparkles size={11} />شروع</span>
                    ) : (
                      <span className="flex items-center gap-1 text-[10px] text-muted-foreground/70"><Lock size={10} />قفل</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {allDone ? (
            <div className="flex flex-col items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-center">
              <p className="text-[13px] font-black text-amber-600 dark:text-amber-400">همهٔ گره‌ها روشن شد — ماجراجویی کامل شد! 🎉</p>
              <Button size="sm" className="h-11 gap-2" onClick={() => { playSound("click"); setPhase("done"); }}>
                <PartyPopper size={15} />مراسم پایان
              </Button>
            </div>
          ) : (
            <p className="text-center text-[11px] text-muted-foreground">گرهٔ روشن را بزن تا مرحلهٔ بعدی شروع شود یا مراحل فتح‌شده را برای کسب ۳ ستاره دوباره بازی کن</p>
          )}
        </div>
      </GameShell>
      <TutorialOverlay game={GAME_KEY} steps={TUTORIAL_STEPS} open={tutorialOpen} onOpenChange={handleTutorialOpenChange} />
    </>
  );
}
