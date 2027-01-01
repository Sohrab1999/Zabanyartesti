"use client";

import { useMemo } from "react";
import { Calendar, CheckCircle2, Pause, Play, Search, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn, faNum, fmtTime } from "@/lib/utils";
import { SquashStretchBox } from "../juice/squash-stretch-box";
import { GameExitGuard } from "../kit/exit-guard";
import { GameShell } from "../kit/game-shell";
import { TutorialOverlay } from "../kit/tutorial-overlay";
import { dragPathBetween, GAME_KEY } from "./engine";
import { WORDSEARCH_TUTORIAL_STEPS } from "./setup-view";
import { WordSearchCluesPanel } from "./wordsearch-clues-panel";
import type { useWordSearchGame } from "./use-wordsearch-game";

export function WordSearchPlayView({ g }: { g: ReturnType<typeof useWordSearchGame> }) {
  const puzzle = g.puzzle;
  const foundCellKeys = useMemo(() => {
    const s = new Set<string>();
    if (puzzle) {
      for (const p of puzzle.placements) {
        if (g.found.has(p.base)) {
          for (const [r, c] of p.cells) s.add(`${r}:${c}`);
        }
      }
    }
    return s;
  }, [puzzle, g.found]);

  const dragCellKeys = useMemo(() => {
    const s = new Set<string>();
    if (g.drag && puzzle) {
      for (const c of dragPathBetween(g.drag.from, g.drag.to, g.size)) s.add(`${c.row}:${c.col}`);
    }
    return s;
  }, [g.drag, puzzle, g.size]);

  if (!puzzle) return null;
  const { grid, placements } = puzzle;
  const pct = Math.round((g.found.size / Math.max(placements.length, 1)) * 100);

  return (
    <>
      <GameShell
        title="شکار کلمه"
        icon={<Search size={18} />}
        stats={
          <>
            {g.dailySeed && (
              <Badge variant="outline" className="gap-1 border-emerald-500/40 text-[10px] text-emerald-600 dark:text-emerald-400">
                <Calendar size={10} />
                روزانه
              </Badge>
            )}
            <Badge variant="secondary" className="gap-1 text-[11px]">
              <Timer size={11} />
              {fmtTime(g.secs)}
            </Badge>
            <Badge variant="secondary" className="gap-1 text-[11px]">
              <CheckCircle2 size={11} className="text-primary" />
              {faNum(g.found.size)} / {faNum(placements.length)}
            </Badge>
          </>
        }
        liveMsg={g.liveMsg}
        progress={
          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-gradient-to-l from-primary to-emerald-400 transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
        }
        paused={g.paused}
        onPauseToggle={g.togglePause}
        muted={g.muted}
        onMuteToggle={g.onMuteToggle}
        onHelp={g.handleHelp}
        onExit={g.handleExitClick}
      >
        <div className="relative">
          <div className={cn("space-y-4", g.paused && "pointer-events-none blur-sm")} aria-hidden={g.paused}>
            <div
              dir="ltr"
              aria-label="جدول حروف پنهان‌شده — با کشیدن روی حروف یا دو ضربه، واژه را انتخاب کن"
              className="mx-auto grid w-full max-w-md touch-none select-none gap-1 rounded-2xl border bg-card p-2 shadow-sm"
              style={{ gridTemplateColumns: `repeat(${g.size}, minmax(0, 1fr))` }}
              onPointerMove={g.onGridPointerMove}
              onPointerUp={(e) => g.endDrag(e, "confirm")}
              onPointerCancel={(e) => g.endDrag(e, "cancel")}
              onPointerLeave={(e) => g.endDrag(e, "confirm")}
            >
              {grid.map((row, r) =>
                row.map((ch, c) => {
                  const key = `${r}:${c}`;
                  const isFound = foundCellKeys.has(key);
                  const isSelected = g.sel?.row === r && g.sel?.col === c;
                  const isDragPath = dragCellKeys.has(key);
                  const isWrong = g.wrongKeys?.includes(key) ?? false;
                  const isPop = g.popKeys?.includes(key) ?? false;
                  const isHintCell = g.hintHighlightKeys.has(key);
                  return (
                    <SquashStretchBox key={key} tier="small" pulseKey={isFound || isHintCell} triggerOnPress>
                      <button
                        type="button"
                        data-cell={`${r}:${c}`}
                        aria-label={`حرف ${ch} — ردیف ${faNum(r + 1)}، ستون ${faNum(c + 1)}`}
                        aria-pressed={isSelected || isDragPath}
                        onClick={() => g.onCellClick(r, c)}
                        onPointerDown={(e) => g.onCellPointerDown(r, c, e)}
                        className={cn(
                          "aspect-square min-h-6 w-full cursor-pointer rounded-md border text-center font-en text-[11px] font-black transition-all sm:text-sm",
                          isFound
                            ? cn("border-primary/50 bg-primary/20 text-primary", isPop && "match-pop")
                            : isWrong
                              ? "match-shake border-destructive/70 bg-destructive/10 text-destructive"
                              : isSelected
                                ? "border-amber-500/70 bg-amber-500/15 ring-2 ring-amber-500"
                                : isDragPath
                                  ? "border-amber-500/40 bg-amber-500/25"
                                  : isHintCell
                                    ? "animate-pulse border-amber-500 bg-amber-500/20 text-amber-700 ring-2 ring-amber-400/70 dark:text-amber-300"
                                    : "border-transparent hover:border-primary/40",
                        )}
                      >
                        {ch}
                      </button>
                    </SquashStretchBox>
                  );
                }),
              )}
            </div>

            <p className="text-center text-[10px] text-muted-foreground">
              با کشیدن انگشت/ماوس روی حروف واژه را شکار کن — یا اول حرف اول و بعد حرف آخر را بزن (با کیبورد: Tab و Enter)
            </p>

            <WordSearchCluesPanel
              clues={g.clues}
              found={g.found}
              showWords={g.showWords}
              setShowWords={g.setShowWords}
              hintTarget={g.hintTarget}
              hintTier={g.hintTier}
              triggerProgressiveHint={g.triggerProgressiveHint}
            />
          </div>

          {g.paused && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-2xl bg-background/80 backdrop-blur-sm">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/15 text-primary">
                <Pause size={26} />
              </span>
              <p className="text-sm font-black">بازی متوقف شد</p>
              <Button onClick={g.resume} className="h-11 gap-2">
                <Play size={16} />
                ادامهٔ بازی
              </Button>
            </div>
          )}
        </div>

        <GameExitGuard open={g.exitAsk} onOpenChange={g.setExitAsk} onConfirm={g.handleConfirmExit} />
        {g.hint.element}
      </GameShell>
      <TutorialOverlay
        game={GAME_KEY}
        steps={WORDSEARCH_TUTORIAL_STEPS}
        open={g.tutorialOpen}
        onOpenChange={g.handleTutorialOpenChange}
      />
    </>
  );
}
