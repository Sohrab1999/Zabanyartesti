"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { faNum } from "../shared";
import { GameExitGuard } from "../kit/exit-guard";
import type { GameInfo } from "./catalog";
import { BestBadge } from "./hub-cards";

export interface ActiveGameBarProps {
  info: GameInfo;
  skillLabel: string;
  playCount: number;
  nextLabel: string | null;
  /** وقتی GameShell مانت است، نوار تکراری مخفی می‌شود و کنترل‌ها درون هدر واحد GameShell رندر می‌شوند */
  hiddenByShell: boolean;
  onRequestExit: () => void;
  onRequestNext: (() => void) | null;
}

export function ActiveGameBar({
  info,
  skillLabel,
  playCount,
  nextLabel,
  hiddenByShell,
  onRequestExit,
  onRequestNext,
}: ActiveGameBarProps) {
  if (hiddenByShell) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border bg-card/70 p-2.5 sm:px-4">
      <div className="flex min-w-0 items-center gap-2.5">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="min-h-10 gap-1.5 text-xs font-bold"
          onClick={onRequestExit}
        >
          <ArrowRight size={15} aria-hidden />
          آزمایشگاه
        </Button>
        <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl", info.tile)}>
          <info.icon size={18} aria-hidden />
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <h2 className="truncate text-sm font-black sm:text-base">{info.name}</h2>
            <Badge variant="secondary" className="text-xs font-bold">
              {skillLabel}
            </Badge>
            <BestBadge game={info.key} />
            {playCount > 0 ? (
              <span className="text-xs tabular-nums text-muted-foreground">{faNum(playCount)} دور</span>
            ) : null}
          </div>
        </div>
      </div>

      {nextLabel && onRequestNext && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onRequestNext}
          className="min-h-10 gap-1.5 text-xs font-bold text-primary hover:bg-primary/10"
          aria-label={`رفتن به ${nextLabel}`}
        >
          {nextLabel}
          <ArrowLeft size={14} aria-hidden />
        </Button>
      )}
    </div>
  );
}

export interface HubExitConfirmDialogProps {
  open: boolean;
  pendingNextName: string | null;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

export function HubExitConfirmDialog({
  open,
  pendingNextName,
  onOpenChange,
  onConfirm,
}: HubExitConfirmDialogProps) {
  const isSwitch = Boolean(pendingNextName);
  return (
    <GameExitGuard
      open={open}
      onOpenChange={onOpenChange}
      onConfirm={onConfirm}
      title={isSwitch ? "تغییر بازی در میانهٔ دور؟" : "خروج از دور فعلی؟"}
      description={
        isSwitch
          ? `پیشرفت این دور ذخیره نمی‌شود و وارد بازی «${pendingNextName}» می‌شوی.`
          : "پیشرفت این دور ذخیره نمی‌شود و به آزمایشگاه برمی‌گردی."
      }
      confirmLabel={isSwitch ? "بله، تغییر بازی" : "بله، خروج"}
      cancelLabel="ادامهٔ بازی"
    />
  );
}

export function ActiveGameStage({
  barProps,
  dialogProps,
  children,
}: {
  barProps: ActiveGameBarProps;
  dialogProps: HubExitConfirmDialogProps;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-4">
      <ActiveGameBar {...barProps} />
      {children}
      <HubExitConfirmDialog {...dialogProps} />
    </div>
  );
}
