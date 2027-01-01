"use client";

import { CheckCircle2, Target, Timer } from "lucide-react";
import { faNum, fmtTime } from "@/lib/utils";
import { ResultScreen } from "./kit/result-screen";
import { calcClozeStars } from "./cloze/engine";
import { ClozeSetupView } from "./cloze/setup-view";
import { ClozePlayView } from "./cloze/play-view";
import { useClozeGame } from "./cloze/use-cloze-game";

export function ClozeGame() {
  const g = useClozeGame();

  if (g.phase === "setup") {
    return <ClozeSetupView g={g} />;
  }

  if (g.phase === "done") {
    const total = g.deck.length;
    const acc = Math.round((g.correctCount / Math.max(total, 1)) * 100);
    const stars = calcClozeStars(g.correctCount, total);
    const perfect = total > 0 && g.correctCount === total;
    return (
      <ResultScreen
        title={perfect ? "همه واژه‌ها درست بود!" : "جای خالی‌ها پر شد!"}
        stars={stars}
        isRecord={g.isRecord}
        errorCount={g.wrongList.length}
        reviewItems={g.wrongList.map((w) => ({ front: w.word, back: w.meaning }))}
        stats={[
          { label: "درست", value: faNum(g.correctCount), icon: <CheckCircle2 size={16} className="text-emerald-500" /> },
          { label: "دقت", value: `${faNum(acc)}٪`, icon: <Target size={16} className="text-teal-500" /> },
          { label: "زمان", value: fmtTime(g.secs), icon: <Timer size={16} className="text-primary" /> },
        ]}
        onReplay={g.start}
        onExit={() => g.setPhase("setup")}
        exitLabel="تنظیمات"
      />
    );
  }

  return <ClozePlayView g={g} />;
}
