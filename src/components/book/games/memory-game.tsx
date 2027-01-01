"use client";

/**
 * بازی «تطبیق حافظه» (Memory Pairs) — ارکستریتور سبک (ماژولار شده زیر ۲۰۰ خط).
 */

import { MousePointerClick, Target, Timer } from "lucide-react";
import { faNum, fmtTime } from "./shared";
import { ResultScreen } from "./kit/result-screen";
import { MemoryPlayView } from "./memory/play-view";
import { MemorySetupView } from "./memory/setup-view";
import { useMemoryGame } from "./memory/use-memory-game";

export function MemoryGame() {
  const g = useMemoryGame();

  if (g.phase === "setup") {
    return <MemorySetupView g={g} />;
  }

  if (g.phase === "done") {
    const acc = Math.round((g.pairCount / Math.max(g.moves, 1)) * 100);
    const stars = acc >= 85 ? 3 : acc >= 60 ? 2 : 1;
    return (
      <ResultScreen
        title="همه جفت‌ها پیدا شد!"
        stars={stars}
        isRecord={g.isRecord}
        errorCount={g.missedWords.length}
        reviewItems={g.missedWords}
        stats={[
          { label: "زمان", value: fmtTime(g.secs), icon: <Timer size={16} className="text-primary" /> },
          { label: "حرکت", value: faNum(g.moves), icon: <MousePointerClick size={16} className="text-teal-500" /> },
          { label: "دقت", value: `${faNum(acc)}٪`, icon: <Target size={16} className="text-amber-500" /> },
        ]}
        onReplay={g.start}
        onExit={() => g.setPhase("setup")}
        exitLabel="تنظیمات"
      />
    );
  }

  return <MemoryPlayView g={g} />;
}
