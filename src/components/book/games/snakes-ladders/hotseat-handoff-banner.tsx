"use client";

/**
 * hotseat-handoff-banner — بنر کوتاه، شفاف و پرکنتراست تحویل نوبت در حالت ۲ تا ۴ نفره (فاز ۴.۴).
 */

import { ArrowLeftRight, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { getPlayerTokenMark } from "./board-accessibility";
import { TOKEN_BG, type Player, type TurnHandoffInfo } from "./types";

const TOKEN_SURFACE_STYLES = [
  "border-emerald-500/45 bg-emerald-500/10 text-emerald-900 dark:text-emerald-100",
  "border-amber-500/45 bg-amber-500/10 text-amber-950 dark:text-amber-100",
  "border-teal-500/45 bg-teal-500/10 text-teal-900 dark:text-teal-100",
  "border-border bg-muted/70 text-foreground",
] as const;

export interface HotseatHandoffBannerProps {
  player: Player;
  playerIndex: number;
  handoff: TurnHandoffInfo;
}

export function HotseatHandoffBanner({
  player,
  playerIndex,
  handoff,
}: HotseatHandoffBannerProps) {
  const reduced = useReducedMotion();
  const mark = getPlayerTokenMark(player, playerIndex);
  const surface = TOKEN_SURFACE_STYLES[player.ci] ?? TOKEN_SURFACE_STYLES[0];
  const Icon = handoff.isBonusTurn ? Sparkles : ArrowLeftRight;

  return (
    <motion.div
      key={handoff.key}
      initial={reduced ? false : { opacity: 0, y: -6, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: reduced ? 0 : 0.22, ease: "easeOut" }}
      role="status"
      aria-live="polite"
      data-testid="hotseat-handoff-banner"
      className={cn(
        "flex items-center justify-between gap-3 rounded-xl border-2 px-3.5 py-2.5 shadow-2xs",
        surface,
      )}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <span
          aria-hidden
          className={cn(
            "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-black text-white ring-2 ring-white dark:ring-slate-950",
            TOKEN_BG[player.ci],
          )}
        >
          {mark}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-black leading-5">
            {handoff.isBonusTurn
              ? `تاس ۶! نوبت اضافه برای ${player.name} — آماده باش!`
              : `نوبت ${player.name} — آماده باش!`}
          </p>
          <p className="text-xs leading-5 opacity-85">
            {handoff.isBonusTurn
              ? "مهرهٔ تو دوباره حرکت می‌کند — به سؤال بعدی پاسخ بده"
              : `دستگاه را به ${player.name} تحویل بده`}
          </p>
        </div>
      </div>

      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-background/70">
        <Icon size={17} aria-hidden />
      </span>
    </motion.div>
  );
}
