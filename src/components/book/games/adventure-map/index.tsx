"use client";

/**
 * بازی «نقشه ماجراجویی» (Adventure Map) — نسخهٔ روگ‌لایت و RPG (فاز ۲ نقشه راه ارتقای ۱۵ بازی).
 * شکسته شده از فایل ۸۴۸ خطی به معماری ماژولار زیر ۱۶۰ خط (`useAdventureGame` + کامپوننت‌های اتمیک).
 */

import { Map } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SetupPanel } from "./setup-panel";
import { StageMap } from "./stage-map";
import { ChallengeView } from "./challenge-view";
import { DoneView } from "./done-view";
import { useAdventureGame } from "./use-adventure-game";

export function AdventureMapGame() {
  const g = useAdventureGame();

  if (g.phase === "setup") {
    return (
      <SetupPanel
        data={g.data}
        lesson={g.lesson}
        setLesson={g.setLesson}
        best={g.best}
        progress={g.progress}
        doneCount={g.doneCount}
        totalStars={g.totalStars}
        allDone={g.allDone}
        beginAdventure={g.beginAdventure}
        setPhase={g.setPhase}
      />
    );
  }

  if (!g.progress && (g.phase === "map" || g.phase === "challenge")) {
    return (
      <Card className="mx-auto max-w-lg rise-in">
        <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
          <Map size={26} className="text-muted-foreground" />
          <p className="text-[13px] font-bold text-muted-foreground">ماجراجویی فعالی پیدا نشد</p>
          <Button className="h-11" onClick={() => g.setPhase("setup")}>
            بازگشت به راه‌اندازی
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (g.phase === "challenge" && !g.challenge) {
    return (
      <Card className="mx-auto max-w-lg rise-in">
        <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
          <Map size={26} className="text-muted-foreground" />
          <p className="text-[13px] font-bold text-muted-foreground">مرحله‌ای در جریان نیست</p>
          <Button className="h-11" onClick={() => g.setPhase("map")}>
            بازگشت به نقشه
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (g.phase === "map" && g.progress) {
    return (
      <StageMap
        progress={g.progress}
        activeRelics={g.activeRelics}
        onToggleRelic={g.handleToggleRelic}
        totalStars={g.totalStars}
        doneCount={g.doneCount}
        allDone={g.allDone}
        muted={g.muted}
        setMuted={g.setMuted}
        handleHelp={g.handleHelp}
        tutorialOpen={g.tutorialOpen}
        handleTutorialOpenChange={g.handleTutorialOpenChange}
        startStage={g.startStage}
        setPhase={g.setPhase}
      />
    );
  }

  if (g.phase === "challenge" && g.challenge) {
    return (
      <ChallengeView
        challenge={g.challenge}
        activeRelics={g.activeRelics}
        isRecord={g.isRecord}
        totalStars={g.totalStars}
        paused={g.paused}
        togglePause={g.togglePause}
        muted={g.muted}
        setMuted={g.setMuted}
        liveMsg={g.liveMsg}
        speed={g.speed}
        exitAsk={g.exitAsk}
        setExitAsk={g.setExitAsk}
        tutorialOpen={g.tutorialOpen}
        handleHelp={g.handleHelp}
        handleTutorialOpenChange={g.handleTutorialOpenChange}
        answerQuiz={g.answerQuiz}
        answerListen={g.answerListen}
        placeTile={g.placeTile}
        pullTile={g.pullTile}
        tapCard={g.tapCard}
        useStageHint={g.useStageHint}
        setChallenge={g.setChallenge}
        startStage={g.startStage}
        backToMap={g.backToMap}
        confirmExitToMap={g.confirmExitToMap}
        resume={g.resume}
        setPhase={g.setPhase}
      />
    );
  }

  if (g.phase === "done" && g.progress) {
    return (
      <DoneView
        progress={g.progress}
        doneCount={g.doneCount}
        totalStars={g.totalStars}
        isRecord={g.isRecord}
        muted={g.muted}
        setMuted={g.setMuted}
        beginAdventure={g.beginAdventure}
        setPhase={g.setPhase}
      />
    );
  }

  return (
    <Card className="mx-auto max-w-lg rise-in">
      <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
        <Map size={26} className="text-muted-foreground" />
        <Button className="h-11" onClick={() => g.setPhase("map")}>
          بازگشت به نقشه
        </Button>
      </CardContent>
    </Card>
  );
}
