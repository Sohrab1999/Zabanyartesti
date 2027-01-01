"use client";

import type { ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  HelpCircle,
  Pause,
  Play,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { HubActiveGameContextValue } from "../hub/active-game-context";
import { mehreganHeaderCls, type SeasonTheme } from "./theme";

export interface GameShellHeaderProps {
  title: string;
  icon: ReactNode;
  stats?: ReactNode;
  season: SeasonTheme;
  motionReduced: boolean;
  onToggleMotion: () => void;
  paused?: boolean;
  onPauseToggle?: () => void;
  muted?: boolean;
  onMuteToggle?: () => void;
  onHelp?: () => void;
  onExit: () => void;
  exitLabel: string;
  hubCtx: HubActiveGameContextValue | null;
}

export function GameShellHeader({
  title,
  icon,
  stats,
  season,
  motionReduced,
  onToggleMotion,
  paused,
  onPauseToggle,
  muted,
  onMuteToggle,
  onHelp,
  onExit,
  exitLabel,
  hubCtx,
}: GameShellHeaderProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {hubCtx && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-10 gap-1.5 rounded-xl px-3 text-xs font-bold"
          onClick={hubCtx.onRequestExitToHub}
          aria-label="بازگشت به آزمایشگاه بازی‌ها"
        >
          <ArrowRight size={14} aria-hidden />
          <span className="hidden sm:inline">آزمایشگاه</span>
        </Button>
      )}
      <span
        aria-hidden
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
          season === "mehregan" && mehreganHeaderCls(),
        )}
      >
        {icon}
      </span>
      <h2 className="text-[15px] font-black">
        {title}
        {season === "mehregan" && <span aria-hidden> 🍁</span>}
      </h2>
      <div data-hud-score="true" className="flex flex-wrap items-center gap-1.5">
        {stats}
      </div>
      <div className="mr-auto flex flex-wrap items-center gap-0.5">
        {hubCtx?.nextLabel && hubCtx.onRequestNextGame && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={hubCtx.onRequestNextGame}
            className="hidden h-10 gap-1 px-2.5 text-xs font-bold text-primary hover:bg-primary/10 md:inline-flex"
            aria-label={`رفتن به ${hubCtx.nextLabel}`}
          >
            {hubCtx.nextLabel}
            <ArrowLeft size={13} aria-hidden />
          </Button>
        )}
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            "h-11 w-11 p-0",
            motionReduced ? "text-muted-foreground/50" : "text-amber-500",
          )}
          onClick={onToggleMotion}
          aria-pressed={!motionReduced}
          aria-label={
            motionReduced ? "فعالسازی افکت‌های حرکتی و لرزش" : "کاهش افکت‌های حرکتی و لرزش"
          }
          title={
            motionReduced
              ? "افکت‌های حرکتی غیرفعال است (کلیک برای فعالسازی)"
              : "کاهش افکت‌های حرکتی (Accessibility)"
          }
        >
          <Sparkles size={15} />
        </Button>
        {onHelp && (
          <Button
            variant="ghost"
            size="sm"
            className="h-11 w-11 p-0 text-muted-foreground"
            onClick={onHelp}
            aria-label="راهنمای بازی"
          >
            <HelpCircle size={15} />
          </Button>
        )}
        {onPauseToggle && (
          <Button
            variant="ghost"
            size="sm"
            className="h-11 w-11 p-0 text-muted-foreground"
            onClick={onPauseToggle}
            aria-pressed={paused}
            aria-label={paused ? "ادامهٔ بازی" : "توقف بازی"}
          >
            {paused ? <Play size={15} /> : <Pause size={15} />}
          </Button>
        )}
        {onMuteToggle && (
          <Button
            variant="ghost"
            size="sm"
            className="h-11 w-11 p-0 text-muted-foreground"
            onClick={onMuteToggle}
            aria-pressed={muted}
            aria-label={muted ? "روشن‌کردن صدا" : "بی‌صدا"}
          >
            {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </Button>
        )}
        <Button
          variant="ghost"
          size="sm"
          className="h-11 text-xs text-muted-foreground"
          onClick={onExit}
        >
          {exitLabel}
        </Button>
      </div>
    </div>
  );
}
