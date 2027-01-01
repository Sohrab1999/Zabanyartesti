"use client";

/**
 * board-canvas — تختهٔ ۱۰×۱۰ مار و پله با پوشش `React.memo`، آیکون‌های استاندارد `lucide-react`
 * و Popover لمسی خانه‌های ویژه (فاز ۳.۱ و ۳.۲).
 */

import { memo, useCallback, useMemo, useState } from "react";
import { TrendingDown, TrendingUp } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { faNum } from "../shared";
import { SPECIAL_TILE_META } from "./board-accessibility";
import { BoardFooterPopover, type InspectedSpecialTile } from "./board-footer-popover";
import { CELL_POS } from "./board-geometry";
import { BoardSvgLayer } from "./board-svg-layer";
import { BoardTokensLayer } from "./board-tokens-layer";
import { SpecialTileIcon } from "./special-tile-icon";
import type { LandingPreview, PreviewOutcome } from "./tactical-engine";
import type { BoardDefinition, BoardGeometry, Player, SpecialTileKind } from "./types";

export interface BoardCanvasProps {
  activeBoard: BoardDefinition;
  boardGeom: BoardGeometry;
  players: readonly Player[];
  positions: readonly number[];
  cur: number;
  pulse: { cells: number[]; kind: "snake" | "ladder" } | null;
  slideMs: number;
  landingPreviews: readonly LandingPreview[];
}

const PREVIEW_RING: Record<PreviewOutcome, string> = {
  goal: "ring-2 ring-emerald-500 bg-emerald-500/20",
  ladder: "ring-2 ring-emerald-500/80 bg-emerald-500/15",
  "shield-block": "ring-2 ring-sky-500/80 bg-sky-500/15",
  snake: "ring-2 ring-rose-500/80 bg-rose-500/15",
  special: "ring-2 ring-amber-500/80 bg-amber-500/15",
  normal: "ring-1 ring-primary/45 bg-primary/5",
};

export const BoardCanvas = memo(function BoardCanvas({
  activeBoard,
  boardGeom,
  players,
  positions,
  cur,
  pulse,
  slideMs,
  landingPreviews,
}: BoardCanvasProps) {
  const reduced = useReducedMotion();
  const [inspected, setInspected] = useState<InspectedSpecialTile | null>(null);

  const previewByRaw = useMemo(() => {
    const map = new Map<number, PreviewOutcome>();
    for (const p of landingPreviews) {
      if (!map.has(p.rawTile)) map.set(p.rawTile, p.outcome);
    }
    return map;
  }, [landingPreviews]);

  const handleToggleSpecialTile = useCallback((tile: number, kind: SpecialTileKind) => {
    setInspected((prev) => (prev && prev.tile === tile ? null : { tile, kind }));
  }, []);

  const handleSelectKind = useCallback((kind: SpecialTileKind) => {
    setInspected({ tile: null, kind });
  }, []);

  const handleClosePopover = useCallback(() => setInspected(null), []);

  return (
    <Card className="mx-auto w-full max-w-lg lg:max-w-[min(100%,calc(100dvh-175px))]" data-testid="snakes-board-canvas">
      <CardContent className="p-2.5 sm:p-3">
        <div className="relative">
          <div dir="rtl" role="group" aria-label={`تختهٔ ${activeBoard.title} — ۱۰۰ خانه`} className="grid grid-cols-10 gap-[3px]">
            {CELL_POS.map((cpos, i) => {
              const n = i + 1;
              const snakeTo = activeBoard.snakes[n];
              const ladderTo = activeBoard.ladders[n];
              const special = activeBoard.specials[n];
              const previewOutcome = previewByRaw.get(n);
              const isPulsing = pulse?.cells.includes(n) ?? false;
              const pulseColor = pulse?.kind === "snake" ? "rgb(239 68 68 / 0.75)" : "rgb(16 185 129 / 0.8)";
              const riders = players.map((pl, pi) => ({ pl, pi })).filter((r) => positions[r.pi] === n);

              const label = [`خانهٔ ${faNum(n)}`];
              if (snakeTo !== undefined) label.push(`مار — برگشت به خانهٔ ${faNum(snakeTo)}`);
              if (ladderTo !== undefined) label.push(`پله — رفتن به خانهٔ ${faNum(ladderTo)}`);
              if (special) label.push(`خانهٔ ویژه: ${SPECIAL_TILE_META[special].label}`);
              if (riders.length > 0) label.push(`مهره: ${riders.map((r) => r.pl.name).join("، ")}`);

              const isInspected = inspected?.tile === n;

              return (
                <motion.div
                  key={n}
                  style={{ gridColumnStart: cpos.col, gridRowStart: cpos.row }}
                  animate={
                    isPulsing && !reduced
                      ? { boxShadow: ["inset 0 0 0 0px transparent", `inset 0 0 0 4px ${pulseColor}`, "inset 0 0 0 0px transparent"] }
                      : { boxShadow: "inset 0 0 0 0px transparent" }
                  }
                  transition={isPulsing && !reduced ? { duration: 0.48, repeat: 1, ease: "easeInOut" } : { duration: 0.15 }}
                  aria-label={special ? undefined : label.join(" — ")}
                  className={cn(
                    "relative aspect-square rounded-[5px] border border-border/70 transition-colors",
                    n === 1 ? "bg-amber-500/15" : n === 100 ? "bg-primary/15" : (cpos.row + cpos.col) % 2 === 0 ? "bg-muted/40" : "bg-card",
                    previewOutcome && PREVIEW_RING[previewOutcome],
                    isInspected && "ring-2 ring-primary",
                  )}
                >
                  <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs font-black text-foreground/75 tabular-nums">
                    {faNum(n)}
                  </span>
                  {snakeTo !== undefined && (
                    <span
                      aria-hidden
                      title={`مار: سقوط به خانهٔ ${faNum(snakeTo)}`}
                      className="pointer-events-none absolute left-0.5 top-0.5 flex items-center justify-center rounded bg-destructive/12 p-0.5 text-destructive"
                    >
                      <TrendingDown size={10} />
                    </span>
                  )}
                  {ladderTo !== undefined && (
                    <span
                      aria-hidden
                      title={`پله: صعود به خانهٔ ${faNum(ladderTo)}`}
                      className="pointer-events-none absolute left-0.5 top-0.5 flex items-center justify-center rounded bg-emerald-500/15 p-0.5 text-emerald-700 dark:text-emerald-300"
                    >
                      <TrendingUp size={10} />
                    </span>
                  )}
                  {special && (
                    <button
                      type="button"
                      data-board-tile="special"
                      aria-label={label.join(" — ")}
                      aria-expanded={isInspected}
                      onClick={() => handleToggleSpecialTile(n, special)}
                      className="absolute inset-0 z-20 flex items-end justify-end rounded-[5px] p-0.5 focus-visible:outline-2 focus-visible:outline-primary"
                    >
                      <span className={cn("inline-flex items-center justify-center rounded-[4px] p-0.5", SPECIAL_TILE_META[special].tileCls)}>
                        <SpecialTileIcon kind={special} size={11} />
                      </span>
                    </button>
                  )}
                </motion.div>
              );
            })}
          </div>

          <BoardSvgLayer boardGeom={boardGeom} />
          <BoardTokensLayer players={players} positions={positions} cur={cur} slideMs={slideMs} />
        </div>

        <BoardFooterPopover
          inspected={inspected}
          onSelectKind={handleSelectKind}
          onClose={handleClosePopover}
        />
      </CardContent>
    </Card>
  );
});
