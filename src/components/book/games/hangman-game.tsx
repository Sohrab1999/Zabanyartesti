"use client";

import { CheckCircle2, Timer, XCircle } from "lucide-react";
import { faNum, fmtTime } from "@/lib/utils";
import { ResultScreen } from "./kit/result-screen";
import { calcHangmanStars } from "./hangman/engine";
import { HangmanSetupView } from "./hangman/setup-view";
import { HangmanPlayView } from "./hangman/play-view";
import { useHangmanGame } from "./hangman/use-hangman-game";

export function HangmanGame() {
  const g = useHangmanGame();

  if (g.phase === "setup") {
    return <HangmanSetupView g={g} />;
  }

  if (g.phase === "done") {
    const wins = g.detail.filter((d) => d.ok).length;
    const losses = g.detail.length - wins;
    const stars = calcHangmanStars(wins, losses, g.detail.length);
    const lostRows = g.detail
      .filter((d) => !d.ok)
      .map((d) => ({
        front: d.word,
        back: g.deck.find((w) => w.word === d.word)?.meaning ?? "",
      }));
    const title =
      wins === g.deck.length && g.deck.length > 0
        ? "همه واژه‌ها را بردی!"
        : wins === 0
          ? "کلمه‌ها این بودند!"
          : "دور تمام شد!";

    return (
      <ResultScreen
        title={title}
        stars={stars}
        isRecord={g.isRecord}
        errorCount={losses}
        reviewItems={lostRows}
        stats={[
          { label: "برد", value: faNum(wins), icon: <CheckCircle2 size={16} className="text-emerald-500" /> },
          { label: "باخت", value: faNum(losses), icon: <XCircle size={16} className="text-destructive" /> },
          { label: "زمان", value: fmtTime(g.secs), icon: <Timer size={16} className="text-primary" /> },
        ]}
        onReplay={g.start}
        onExit={() => g.setPhase("setup")}
        exitLabel="تنظیمات"
      />
    );
  }

  return <HangmanPlayView g={g} />;
}
