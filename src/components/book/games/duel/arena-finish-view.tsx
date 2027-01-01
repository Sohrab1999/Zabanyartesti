"use client";

import { Check, Crown, Flame, Loader2, LogOut, RotateCcw, Share2, Trophy, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn, faNum } from "@/lib/utils";
import { DuelReviewList } from "./duel-review-list";
import type { useDuelTransport } from "./use-duel-transport";

export function ArenaFinishedView({ s }: { s: ReturnType<typeof useDuelTransport> }) {
  if (!s.finished) return null;
  const finalMe = s.finished.finalScores.find((x) => x.id === s.meId) ?? null;
  const finalOpp = s.finished.finalScores.find((x) => x.id !== s.meId) ?? null;
  const res = finalMe && finalOpp ? (finalMe.score > finalOpp.score ? "win" : finalMe.score < finalOpp.score ? "loss" : "draw") : null;
  const isGhost = s.arenaMode === "ghost-challenge";
  const onlineOpponentLeft = s.arenaMode === "online" && s.players.length < 2;
  const headline = isGhost
    ? (res === "win" ? "رکورد دوستت را شکستی!" : res === "draw" ? "مساوی با رکورد دوستت!" : "رکورد دوستت بالاتر ماند")
    : (res === "win" ? "بردی!" : res === "loss" ? "حریف برد" : res === "draw" ? "مساوی شد!" : "دوئل تمام شد");

  return (
    <div className="min-w-0 space-y-3.5">
      <header
        className={cn(
          "flex min-w-0 items-center gap-3 rounded-2xl p-3.5",
          res === "win"
            ? "bg-gradient-to-bl from-amber-500/20 via-amber-500/5 to-transparent"
            : "bg-gradient-to-bl from-emerald-500/15 via-transparent to-transparent",
        )}
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
          {res === "win" ? <Crown size={20} /> : <Trophy size={20} />}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-[15px] font-black">{headline}</h2>
          <p className="text-[11px] text-muted-foreground">
            {faNum(s.finished.duration)} ثانیه دوئل — نتیجه در آمار بازی‌ها و رده‌بندی ثبت شد
          </p>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={s.handleExit}
          aria-label="بستن نتیجهٔ دوئل"
          className="h-9 w-9 shrink-0 rounded-full text-muted-foreground hover:text-foreground"
        >
          <X size={18} />
        </Button>
      </header>

      <div className="grid grid-cols-2 gap-2.5">
        {[finalMe, finalOpp].map((f, i) => {
          if (!f) return null;
          const isWinnerCard = (res === "win" && i === 0) || (res === "loss" && i === 1);
          const isLoserCard = (res === "loss" && i === 0) || (res === "win" && i === 1);
          return (
            <div
              key={f.id}
              className={cn(
                "min-w-0 rounded-xl border p-3 text-center transition-colors",
                isWinnerCard
                  ? "border-amber-500/60 bg-amber-500/10"
                  : isLoserCard
                    ? "border-border/70 bg-muted/30"
                    : "border-emerald-500/35 bg-emerald-500/10",
              )}
            >
              <div className="mb-1 flex h-4 items-center justify-center">
                {isWinnerCard && <Crown size={15} className="text-amber-500" aria-label="برنده" />}
              </div>
              <p className="truncate text-[12px] font-bold">
                {f.id === s.meId ? `${f.name} (تو)` : isGhost ? `رکورد ${f.name}` : f.name}
              </p>
              <p className="text-2xl font-black tabular-nums">{faNum(f.score)}</p>
              <p className="text-[11px] tabular-nums text-muted-foreground">{faNum(f.correct)} پاسخ درست</p>
            </div>
          );
        })}
      </div>

      <DuelReviewList
        entries={s.finished.packSummary.map((q, qi) => ({
          id: q.id,
          text: q.text,
          options: q.options,
          answer: q.answer,
          myChoice: s.myAnswers[qi] ?? null,
          lesson: q.lesson,
          category: q.category,
        }))}
        open={s.reviewOpen}
        onOpenChange={s.setReviewOpen}
        srsAddedCount={s.srsAddedCount}
      />

      <div className="space-y-2">
        <div className="flex min-w-0 gap-2">
          {s.isHost ? (
            <Button
              type="button"
              onClick={s.handleRematch}
              disabled={s.busy || onlineOpponentLeft}
              className="h-11 min-w-0 flex-1 gap-2 bg-emerald-600 text-white hover:bg-emerald-700"
            >
              <RotateCcw size={15} className="shrink-0" />
              <span className="truncate">
                {onlineOpponentLeft ? "حریف از اتاق خارج شد" : "دور دوباره با سؤالات تازه"}
              </span>
            </Button>
          ) : (
            <div className="flex h-11 min-w-0 flex-1 items-center justify-center rounded-xl border border-dashed px-2 text-[12px] text-muted-foreground">
              {onlineOpponentLeft ? "میزبان از اتاق خارج شد" : "میزبان تصمیم دور دوباره می‌گیرد…"}
            </div>
          )}
          <Button
            type="button"
            variant="outline"
            onClick={s.handleExit}
            className="h-11 shrink-0 gap-1.5 px-3.5"
          >
            <LogOut size={15} />
            خروج
          </Button>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={s.handleCreateChallenge}
          disabled={s.challengeStatus === "creating"}
          className="min-h-11 w-full gap-2 border-border bg-card text-xs font-bold hover:border-amber-500/50 hover:bg-amber-500/5"
        >
          {s.challengeStatus === "creating" ? (
            <Loader2 size={14} className="animate-spin" />
          ) : s.challengeStatus === "copied" || s.challengeStatus === "shared" ? (
            <Check size={14} className="text-emerald-600" />
          ) : (
            <Flame size={14} className="text-amber-600 dark:text-amber-400" />
          )}
          <span className="truncate">
            {s.challengeStatus === "copied"
              ? "لینک چالش نوبتی کپی شد — برای دوستت بفرست!"
              : s.challengeStatus === "shared"
                ? "چالش نوبتی ارسال شد!"
                : "ارسال چالش نوبتی به دوست (رکورد منو بزن!)"}
          </span>
          {s.challengeStatus === "idle" && <Share2 size={13} className="mr-auto shrink-0 opacity-70" />}
        </Button>
      </div>
    </div>
  );
}
