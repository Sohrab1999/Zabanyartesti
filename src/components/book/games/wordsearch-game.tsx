"use client";

import { Target, Timer, XCircle } from "lucide-react";
import { faNum, fmtTime } from "@/lib/utils";
import { ResultScreen } from "./kit/result-screen";
import { calcWordSearchStars } from "./wordsearch/engine";
import { WordSearchSetupView } from "./wordsearch/setup-view";
import { WordSearchPlayView } from "./wordsearch/play-view";
import { useWordSearchGame } from "./wordsearch/use-wordsearch-game";

export function WordSearchGame() {
  const g = useWordSearchGame();

  if (g.phase === "setup") {
    return <WordSearchSetupView g={g} />;
  }

  if (g.phase === "done") {
    const stars = calcWordSearchStars(g.wrongCount);
    return (
      <ResultScreen
        title="همه شکار شدند!"
        stars={stars}
        isRecord={g.isRecord}
        errorCount={g.wrongCount}
        reviewItems={g.missedWords}
        stats={[
          { label: "زمان", value: fmtTime(g.finalSecs ?? g.secs), icon: <Timer size={16} className="text-primary" /> },
          { label: "واژه", value: faNum(g.clues.length), icon: <Target size={16} className="text-teal-500" /> },
          { label: "خطا", value: faNum(g.wrongCount), icon: <XCircle size={16} className="text-amber-500" /> },
        ]}
        onReplay={g.start}
        onExit={() => g.setPhase("setup")}
        exitLabel="تنظیمات"
      />
    );
  }

  return <WordSearchPlayView g={g} />;
}
