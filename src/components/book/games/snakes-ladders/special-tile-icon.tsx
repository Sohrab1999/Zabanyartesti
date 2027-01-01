"use client";

/**
 * special-tile-icon — نگاشت آیکون استاندارد `lucide-react` برای ۴ نوع خانهٔ ویژه (صفر ایموجی سیستمی — فاز ۳.۱).
 */

import { Dices, Shield, Star, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { SPECIAL_TILE_META } from "./board-accessibility";
import type { SpecialTileKind } from "./types";

export interface SpecialTileIconProps {
  kind: SpecialTileKind;
  size?: number;
  className?: string;
}

export function SpecialTileIcon({ kind, size = 12, className }: SpecialTileIconProps) {
  const cls = cn("shrink-0", SPECIAL_TILE_META[kind].iconCls, className);
  switch (kind) {
    case "shield":
      return <Shield size={size} className={cls} aria-hidden />;
    case "boost":
      return <Zap size={size} className={cls} aria-hidden />;
    case "loaded-dice":
      return <Dices size={size} className={cls} aria-hidden />;
    case "star":
      return <Star size={size} className={cls} aria-hidden />;
  }
}
