"use client";

import { Handshake, Target, Timer } from "lucide-react";
import { ResultScreen } from "../kit/result-screen";
import { faNum, fmtTime } from "../shared";
import { MatchPlayView } from "./play-view";
import { MatchSetupView } from "./setup-view";
import { useMatchGame } from "./use-match-game";

export function MatchGame() {
  const g = useMatchGame();

  if (g.phase === "setup") {
    return <MatchSetupView g={g} />;
  }

  if (g.phase === "done") {
    const acc = Math.round((g.deck.length / Math.max(g.attempts, g.deck.length)) * 100);
    const stars = acc >= 85 ? 3 : acc >= 65 ? 2 : 1;
    return (
      <ResultScreen
        title="همه جفت‌ها کامل شد!"
        stars={stars}
        isRecord={g.isRecord}
        errorCount={g.missedWords.length}
        reviewItems={g.missedWords}
        stats={[
          { label: "زمان", value: fmtTime(g.secs), icon: <Timer size={16} className="text-primary" /> },
          { label: "دقت", value: `${faNum(acc)}٪`, icon: <Target size={16} className="text-teal-500" /> },
          { label: "جفت درست", value: faNum(g.deck.length), icon: <Handshake size={16} className="text-amber-500" /> },
        ]}
        onReplay={g.start}
        onExit={() => g.setPhase("setup")}
        exitLabel="تنظیمات"
      />
    );
  }

  return <MatchPlayView g={g} />;
}
