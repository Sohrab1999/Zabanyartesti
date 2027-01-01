"use client";

/**
 * بازی «حروف جابه‌جا» (Word Scramble) — ارکستریتور سبک (ماژولار شده زیر ۲۰۰ خط).
 */

import { Coins, Lightbulb, Target } from "lucide-react";
import { faNum, fmtTime } from "./shared";
import { levelScore } from "./kit/difficulty";
import { ResultScreen } from "./kit/result-screen";
import { baseWord } from "./scramble/engine";
import { ScramblePlayView } from "./scramble/play-view";
import { ScrambleSetupView } from "./scramble/setup-view";
import { useScrambleGame } from "./scramble/use-scramble-game";

export function ScrambleGame() {
  const g = useScrambleGame();

  if (g.phase === "setup") {
    return <ScrambleSetupView g={g} />;
  }

  if (g.phase === "done") {
    const acc = Math.round((g.solved / Math.max(g.deck.length, 1)) * 100);
    const stars = acc >= 90 ? 3 : acc >= 65 ? 2 : 1;
    const reviewRows = g.detail
      .filter((d) => !d.ok)
      .map((d) => ({
        front: d.word,
        back: g.deck.find((w) => baseWord(w.word) === d.word)?.meaning ?? "",
      }));
    return (
      <ResultScreen
        title={`دور تمام شد — ${fmtTime(g.secs)}`}
        stars={stars}
        isRecord={g.isRecord}
        errorCount={g.skipped}
        reviewItems={reviewRows}
        stats={[
          {
            label: "امتیاز",
            value: faNum(levelScore(g.roundScore, g.level)),
            icon: <Coins size={16} className="text-amber-500" />,
          },
          {
            label: "دقت",
            value: `${faNum(acc)}٪`,
            icon: <Target size={16} className="text-teal-500" />,
          },
          {
            label: "راهنما",
            value: faNum(g.hinted),
            icon: <Lightbulb size={16} className="text-primary" />,
          },
        ]}
        onReplay={g.start}
        onExit={() => g.setPhase("setup")}
        exitLabel="تنظیمات"
      />
    );
  }

  return <ScramblePlayView g={g} />;
}
