"use client";

import { CheckCircle2, Sparkles, Target } from "lucide-react";
import { faNum } from "@/lib/utils";
import { levelScore } from "./kit/difficulty";
import { ResultScreen } from "./kit/result-screen";
import { ListeningPlayView } from "./listening/play-view";
import { ListeningSetupView } from "./listening/setup-view";
import { useListeningHunt } from "./listening/use-listening-hunt";

export function ListeningHuntGame() {
  const g = useListeningHunt();

  if (g.phase === "setup") {
    return <ListeningSetupView g={g} />;
  }

  if (g.phase === "done") {
    const acc = Math.round((g.correct / Math.max(g.deck.length, 1)) * 100);
    const stars = acc >= 90 ? 3 : acc >= 65 ? 2 : 1;
    const perfect = g.deck.length > 0 && g.correct === g.deck.length;
    const finalScore = levelScore(Math.max(0, g.correct - g.penalty), g.level);

    return (
      <ResultScreen
        title={perfect ? "همه واژه‌ها شکار شد!" : "شکار تمام شد!"}
        stars={stars}
        isRecord={g.isRecord}
        errorCount={g.wrongList.length}
        reviewItems={g.wrongList.map((w) => ({ front: w.word, back: w.meaning }))}
        stats={[
          {
            label: "درست",
            value: faNum(g.correct),
            icon: <CheckCircle2 size={16} className="text-emerald-500" />,
          },
          {
            label: "دقت",
            value: `${faNum(acc)}٪`,
            icon: <Target size={16} className="text-teal-500" />,
          },
          {
            label: "امتیاز",
            value: faNum(finalScore),
            icon: <Sparkles size={16} className="text-amber-500" />,
          },
        ]}
        onReplay={g.start}
        onExit={() => g.setPhase("setup")}
        exitLabel="تنظیمات"
      />
    );
  }

  return <ListeningPlayView g={g} />;
}
