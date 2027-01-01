"use client";

/**
 * hud-tap-strip.tsx — نوار پایین میدان نبرد (`FPS Game Flow UX`)
 * در حالت کلیک ساده (`tapMode`) دکمه‌های ۴گزینه‌ای را نشان می‌دهد؛
 * در حالت نشانه‌روی سه‌بعدی، دکمه‌های متعارض را پنهان کرده و فقط راهنمای ظریف کنترل‌ها را نمایش می‌دهد.
 */

import { memo } from "react";
import { Hand } from "lucide-react";
import { shouldShowTapAnswerButtons } from "../game-flow-state";

export interface HudTapStripProps {
  options: string[];
  locked: boolean;
  tapMode: boolean;
  onSelect: (id: string) => void;
  onEnableTapMode?: () => void;
}

export const HudTapStrip = memo(function HudTapStrip({
  options,
  locked,
  tapMode,
  onSelect,
  onEnableTapMode,
}: HudTapStripProps) {
  if (!shouldShowTapAnswerButtons(tapMode)) {
    return (
      <div className="pointer-events-none flex items-center justify-center px-3 pb-2">
        <div className="pointer-events-auto hidden items-center gap-3 rounded-full border border-white/10 bg-slate-950/78 px-3.5 py-1 text-[10px] font-bold text-slate-300 sm:flex">
          <span>WASD حرکت</span>
          <span className="text-slate-600">·</span>
          <span>کلیک چپ شلیک</span>
          <span className="text-slate-600">·</span>
          <span>کلیک راست اسکوپ</span>
          <span className="text-slate-600">·</span>
          <span>R خشاب · G حذف ۲ غلط · Esc توقف</span>
          {onEnableTapMode && (
            <>
              <span className="text-slate-600">·</span>
              <button
                type="button"
                onClick={onEnableTapMode}
                className="inline-flex items-center gap-1 font-extrabold text-cyan-300 transition hover:text-cyan-200"
              >
                <Hand className="size-3" />
                تپ ساده
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="pointer-events-auto relative z-20 flex flex-wrap items-center justify-center gap-1.5 bg-gradient-to-t from-slate-950/92 via-slate-950/65 to-transparent px-3 pb-3 pt-2">
      {options.map((opt, idx) => (
        <button
          key={opt + idx}
          type="button"
          disabled={locked}
          onClick={() => onSelect(`opt-${idx}`)}
          dir="auto"
          className="rounded-xl border border-amber-400/50 bg-slate-900/92 px-3 py-1.5 text-xs font-bold text-white shadow-md transition hover:border-amber-300 hover:bg-amber-500/20 active:scale-95 disabled:opacity-50 sm:px-4 sm:py-2 sm:text-sm"
        >
          <span className="ml-1.5 inline-block rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-amber-300">
            {idx + 1}
          </span>
          {opt}
        </button>
      ))}
    </div>
  );
});
