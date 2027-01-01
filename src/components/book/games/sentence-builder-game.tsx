"use client";

import { CheckCircle2, Timer, XCircle } from "lucide-react";
import { faNum, fmtTime } from "@/lib/utils";
import { ResultScreen } from "./kit/result-screen";
import { calcSentenceStars } from "./sentence-builder/engine";
import { SentenceSetupView } from "./sentence-builder/setup-view";
import { SentencePlayView } from "./sentence-builder/play-view";
import { useSentenceGame } from "./sentence-builder/use-sentence-game";

export function SentenceBuilderGame() {
  const g = useSentenceGame();

  if (g.phase === "setup") {
    return (
      <SentenceSetupView
        lesson={g.lesson}
        setLesson={g.setLesson}
        count={g.count}
        setCount={g.setCount}
        level={g.level}
        onChangeLevel={g.changeLevel}
        lessons={g.data.vocab.lessons}
        allPoolCount={g.allPoolCount}
        poolCount={g.poolInfo.pool.length}
        widened={g.poolInfo.widened}
        weakCount={g.weakCount}
        bestTime={g.bestTime}
        onStart={g.start}
        tutorialOpen={g.tutorialOpen}
        onTutorialOpenChange={g.handleTutorialOpenChange}
      />
    );
  }

  if (g.phase === "done") {
    const stars = calcSentenceStars(g.solved, g.deck.length);
    return (
      <ResultScreen
        title="همه جمله‌ها چیده شد!"
        stars={stars}
        isRecord={g.isRecord}
        errorCount={g.missedWords.length}
        reviewItems={g.missedWords}
        stats={[
          { label: "زمان", value: fmtTime(g.secs), icon: <Timer size={16} className="text-primary" /> },
          { label: "درست", value: faNum(g.solved), icon: <CheckCircle2 size={16} className="text-emerald-500" /> },
          { label: "ردشده", value: faNum(g.skipped), icon: <XCircle size={16} className="text-amber-500" /> },
        ]}
        onReplay={g.start}
        onExit={() => g.setPhase("setup")}
      />
    );
  }

  return <SentencePlayView g={g} />;
}
