"use client";

/**
 * done-view — نمای پایان «مار و پله واژگانی» با پاکسازی `DS_CLEAN_ZERO`،
 * تایپوگرافی ≥۱۲px و نشانگر دسترس‌پذیر مهره‌ها بدون ایموجی سیستمی (فاز ۳.۱ و ۳.۲).
 */

import { Bot, Crown, Dices, Shield, Star, Timer, Trophy, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ResultScreen } from "../kit/result-screen";
import { faNum, fmtTime } from "../shared";
import { getPlayerTokenMark } from "./board-accessibility";
import { todayBoardSeed } from "./boards-catalog";
import type { DailySeededRecord } from "./daily-challenge";
import { DailyShareCard } from "./daily-share-card";
import { computeMatchStars } from "./feedback-logic";
import { MistakeReviewCard } from "./mistake-review-card";
import { TOKEN_BG, type BoardId, type Journey, type MatchMistake, type Player, type PlayerInventory, type PStats } from "./types";
import { CONFETTI, VictoryConfetti } from "./victory-confetti";

export { CONFETTI };

export interface DoneViewProps {
  boardId: BoardId;
  boardSeed?: number;
  boardTitle: string;
  winner: number | null;
  players: readonly Player[];
  stats: readonly PStats[];
  inventories: readonly PlayerInventory[];
  mistakes: readonly MatchMistake[];
  journey: Journey;
  isRecord: boolean;
  xpGained: number;
  dailyRecord: DailySeededRecord | null;
  isNewDailyRecord: boolean;
  qNum: number;
  rolls: number;
  finalSecs: number;
  onReplay: () => void;
  onExitToSetup: () => void;
}

export function DoneView({
  boardId, boardSeed, boardTitle, winner, players, stats, inventories, mistakes,
  journey, isRecord, xpGained, dailyRecord, isNewDailyRecord, qNum, rolls, finalSecs,
  onReplay, onExitToSetup,
}: DoneViewProps) {
  const wp = winner !== null ? players[winner] : undefined;
  const winnerInv = winner !== null ? inventories[winner] : undefined;
  const stars = computeMatchStars(journey, winnerInv?.stars ?? 0);
  const humanPlayers = players.filter((pl) => !pl.isBot);
  const humanCorrect = players.reduce((a, pl, i) => a + (pl.isBot ? 0 : (stats[i]?.correct ?? 0)), 0);
  const humanAsked = players.reduce((a, pl, i) => a + (pl.isBot ? 0 : (stats[i]?.asked ?? 0)), 0);

  const resultStats = [
    { label: "نوبت‌ها", value: faNum(qNum), icon: <Users size={16} className="text-emerald-600 dark:text-emerald-400" /> },
    { label: "تاس‌ها", value: faNum(rolls), icon: <Dices size={16} className="text-amber-500" /> },
    { label: "مدت", value: fmtTime(finalSecs), icon: <Timer size={16} className="text-teal-500" /> },
    ...(xpGained > 0
      ? [{ label: "امتیاز XP", value: `+${faNum(xpGained)}`, icon: <Trophy size={16} className="text-amber-500" /> }]
      : []),
  ];

  return (
    <div className="relative mx-auto max-w-xl space-y-3" data-testid="snakes-done-view">
      {wp && !wp.isBot && <VictoryConfetti />}
      <ResultScreen
        title={wp ? `${wp.name} در بورد «${boardTitle}» برنده شد!` : "بازی تمام شد!"}
        stars={stars}
        isRecord={isRecord}
        stats={resultStats}
        onReplay={onReplay}
        onExit={onExitToSetup}
        exitLabel="تنظیمات و انتخاب بورد"
      />

      {boardId === "daily-seeded" && (
        <DailyShareCard
          seed={boardSeed ?? todayBoardSeed()}
          winnerName={wp?.name ?? ""}
          humanWon={wp ? !wp.isBot : false}
          stars={stars}
          moves={rolls}
          secs={finalSecs}
          boardStars={winnerInv?.stars ?? 0}
          laddersUp={journey.up}
          snakesDown={journey.down}
          correct={humanCorrect}
          asked={humanAsked}
          bestRecord={dailyRecord}
          isNewBest={isNewDailyRecord}
        />
      )}

      <MistakeReviewCard mistakes={mistakes} showPlayerName={humanPlayers.length > 1} />

      <Card>
        <CardContent className="space-y-2 p-4">
          <p className="text-xs font-black text-muted-foreground">کارنامهٔ بازیکن‌ها</p>
          {players.map((pl, i) => {
            const inv = inventories[i];
            const mark = getPlayerTokenMark(pl, i);
            return (
              <div key={i} className="flex flex-wrap items-center gap-2 rounded-xl bg-muted/50 px-3 py-2.5 text-xs">
                <span
                  aria-hidden
                  className={cn(
                    "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-black text-white ring-2 ring-white dark:ring-slate-950",
                    TOKEN_BG[pl.ci],
                  )}
                >
                  {mark}
                </span>
                <span className="font-bold text-foreground">{pl.name}</span>
                {pl.isBot && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground">
                    <Bot size={13} aria-hidden />
                    ربات
                  </span>
                )}
                {winner === i && (
                  <span className="inline-flex items-center gap-1 text-xs font-black text-amber-700 dark:text-amber-300">
                    <Crown size={13} aria-hidden />
                    برنده
                  </span>
                )}
                {(inv?.stars ?? 0) > 0 && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-yellow-700 dark:text-yellow-300 tabular-nums">
                    <Star size={13} aria-hidden />
                    {faNum(inv?.stars ?? 0)}
                  </span>
                )}
                {(inv?.shields ?? 0) > 0 && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-sky-700 dark:text-sky-300 tabular-nums">
                    <Shield size={13} aria-hidden />
                    {faNum(inv?.shields ?? 0)}
                  </span>
                )}
                <span className="mr-auto flex items-center gap-2.5 text-xs text-muted-foreground tabular-nums">
                  <span>سؤال: {faNum(stats[i]?.asked ?? 0)}</span>
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">درست: {faNum(stats[i]?.correct ?? 0)}</span>
                  <span className="font-bold text-destructive">غلط: {faNum(stats[i]?.wrong ?? 0)}</span>
                </span>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
