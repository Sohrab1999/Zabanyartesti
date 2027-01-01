"use client";

/**
 * board-footer-popover — راهنمای خوانای تخته (۱۲px، صفر ایموجی) و Popover لمسی شرح خانه‌های ویژه (فاز ۳.۱ و ۳.۲).
 */

import { Dices, Keyboard, TrendingDown, TrendingUp, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { faNum } from "../shared";
import { SPECIAL_TILE_META } from "./board-accessibility";
import { SpecialTileIcon } from "./special-tile-icon";
import type { SpecialTileKind } from "./types";

export interface InspectedSpecialTile {
  tile: number | null;
  kind: SpecialTileKind;
}

export interface BoardFooterPopoverProps {
  inspected: InspectedSpecialTile | null;
  onSelectKind: (kind: SpecialTileKind) => void;
  onClose: () => void;
}

const SPECIAL_ORDER: readonly SpecialTileKind[] = ["shield", "boost", "loaded-dice", "star"];

export function BoardFooterPopover({ inspected, onSelectKind, onClose }: BoardFooterPopoverProps) {
  const meta = inspected ? SPECIAL_TILE_META[inspected.kind] : null;

  return (
    <div className="mt-2.5 space-y-2">
      {inspected && meta && (
        <div
          role="dialog"
          aria-label={`توضیح خانهٔ ویژه: ${meta.label}`}
          data-testid="special-tile-popover"
          className="flex items-start justify-between gap-2 rounded-xl border border-primary/40 bg-muted/60 px-3 py-2 text-xs shadow-xs"
        >
          <div className="flex items-start gap-2">
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-background">
              <SpecialTileIcon kind={inspected.kind} size={15} />
            </span>
            <div className="space-y-0.5">
              <p className="text-xs font-black text-foreground">
                {meta.label}
                {inspected.tile !== null ? ` — خانهٔ ${faNum(inspected.tile)}` : ""}
              </p>
              <p className="text-xs leading-5 text-muted-foreground">{meta.descriptionFa}</p>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClose}
            aria-label="بستن توضیح خانهٔ ویژه"
            className="min-h-10 min-w-10 shrink-0 p-0 text-muted-foreground hover:text-foreground"
          >
            <X size={16} aria-hidden />
          </Button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <TrendingUp size={13} className="text-emerald-600 dark:text-emerald-400" aria-hidden />
          پله: صعود
        </span>
        <span className="inline-flex items-center gap-1">
          <TrendingDown size={13} className="text-destructive" aria-hidden />
          مار: سقوط
        </span>
        <span className="inline-flex items-center gap-1">
          <Dices size={13} aria-hidden />
          تاس ۶: نوبت اضافه
        </span>
        <span className="inline-flex items-center gap-1">
          <Keyboard size={13} aria-hidden />
          کلید ۱ تا ۴
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-1.5" aria-label="راهنمای لمسی خانه‌های ویژه">
        {SPECIAL_ORDER.map((kind) => {
          const item = SPECIAL_TILE_META[kind];
          const active = inspected?.kind === kind;
          return (
            <Button
              key={kind}
              type="button"
              variant={active ? "secondary" : "ghost"}
              size="sm"
              onClick={() => (active && inspected?.tile === null ? onClose() : onSelectKind(kind))}
              className="min-h-10 gap-1.5 px-2.5 text-xs font-semibold text-foreground/85"
            >
              <SpecialTileIcon kind={kind} size={14} />
              {item.shortLabel}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
