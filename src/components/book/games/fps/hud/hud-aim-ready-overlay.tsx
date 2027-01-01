"use client";

/**
 * hud-aim-ready-overlay.tsx — لایهٔ شفاف آماده‌باش و قفل نشانه‌روی (`First-Action Flow`)
 * هنگام ورود به میدان نبرد در حالت سه‌بعدی (یا پس از Esc)، تایمر را متوقف نگه می‌دارد تا بازیکن
 * بدون استرس بفهمد دقیقاً چه کار کند و با یک کلیک قفل ماوس را فعال کند (بدون `backdrop-blur`).
 */

import { memo } from "react";
import { Crosshair, Hand, Maximize2, Minimize2, MousePointerClick } from "lucide-react";

export interface HudAimReadyOverlayProps {
  visible: boolean;
  questionPrompt?: string;
  actionHint: string;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  onEngageAim: () => void;
  onSwitchToTapMode: () => void;
}

export const HudAimReadyOverlay = memo(function HudAimReadyOverlay({
  visible,
  questionPrompt,
  actionHint,
  isFullscreen = false,
  onToggleFullscreen,
  onEngageAim,
  onSwitchToTapMode,
}: HudAimReadyOverlayProps) {
  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label="آماده‌باش نشانه‌روی سه‌بعدی"
      onClick={onEngageAim}
      className="pointer-events-auto absolute inset-0 z-30 flex cursor-pointer items-center justify-center bg-slate-950/72 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md space-y-4 rounded-3xl border border-amber-400/45 bg-slate-900/95 p-5 text-center text-white shadow-2xl"
      >
        <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-rose-500 text-slate-950 shadow-lg shadow-amber-500/30">
          <Crosshair className="size-6 stroke-[2.5]" />
        </div>

        <div className="space-y-1">
          <p className="text-[11px] font-black tracking-wide text-amber-300">
            تایمر تا لحظهٔ شروع متوقف است
          </p>
          <h3 className="text-base font-black sm:text-lg">
            برای قفل نشانه‌روی و شلیک کلیک کن
          </h3>
          {questionPrompt && (
            <div className="mt-2 rounded-xl border border-white/10 bg-slate-950/90 px-3 py-2">
              <div className="text-[10px] font-bold text-cyan-300">{actionHint}</div>
              <div dir="auto" className="mt-0.5 line-clamp-2 text-sm font-black text-white">
                {questionPrompt}
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2 text-[11px]">
          <div className="rounded-xl border border-white/10 bg-white/5 px-2 py-2">
            <div className="font-mono font-black text-amber-300">ماوس</div>
            <div className="mt-0.5 text-slate-300">نشانه‌روی و شلیک</div>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 px-2 py-2">
            <div className="font-mono font-black text-sky-300">WASD</div>
            <div className="mt-0.5 text-slate-300">حرکت در میدان</div>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 px-2 py-2">
            <div className="font-mono font-black text-emerald-300">Esc / R</div>
            <div className="mt-0.5 text-slate-300">آزادسازی / خشاب</div>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={onEngageAim}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-400 to-rose-500 px-5 py-3 text-sm font-black text-slate-950 shadow-lg shadow-amber-500/30 transition hover:brightness-110"
          >
            <MousePointerClick className="size-4" />
            شروع نشانه‌روی سه‌بعدی
          </button>

          {onToggleFullscreen && (
            <button
              type="button"
              onClick={onToggleFullscreen}
              aria-pressed={isFullscreen}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-2xl border border-cyan-400/35 bg-cyan-500/15 px-4 py-2 text-xs font-extrabold text-cyan-200 transition hover:bg-cyan-500/25"
            >
              {isFullscreen ? <Minimize2 className="size-3.5" /> : <Maximize2 className="size-3.5" />}
              {isFullscreen ? "خروج از حالت تمام‌صفحه" : "نمای تمام‌صفحه (Alt+Enter)"}
            </button>
          )}

          <button
            type="button"
            onClick={onSwitchToTapMode}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-2xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-slate-200 transition hover:bg-white/15 hover:text-white"
          >
            <Hand className="size-3.5 text-cyan-300" />
            ترجیح می‌دهم با کلیک ساده (بدون قفل ماوس) بازی کنم
          </button>
        </div>
      </div>
    </div>
  );
});
