import { memo } from "react";
import { Maximize2, Minimize2, Pause, Play, RotateCcw, Settings2, Volume2, VolumeX } from "lucide-react";

export interface HudPauseModalProps {
  paused: boolean;
  musicEnabled: boolean;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  onResume: () => void;
  onRestart: () => void;
  onToggleMusic: (enabled: boolean) => void;
  onExitSetup: () => void;
}

/**
 * دیالوگ توقف سریع درون میدان نبرد (بدون استفاده از `backdrop-blur` روی بوم WebGL طبق قانون ۶).
 */
export const HudPauseModal = memo(function HudPauseModal({
  paused,
  musicEnabled,
  isFullscreen = false,
  onToggleFullscreen,
  onResume,
  onRestart,
  onToggleMusic,
  onExitSetup,
}: HudPauseModalProps) {
  if (!paused) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="توقف مأموریت"
      className="pointer-events-auto absolute inset-0 z-30 flex items-center justify-center bg-slate-950/90 p-4"
    >
      <div className="w-full max-w-sm space-y-4 rounded-3xl border border-slate-700/80 bg-slate-900 p-5 text-white shadow-2xl">
        <div className="flex items-center gap-2.5 border-b border-white/10 pb-3">
          <div className="flex size-10 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-300">
            <Pause className="size-5" />
          </div>
          <div>
            <h3 className="text-base font-black">مأموریت متوقف شد</h3>
            <p className="text-[11px] text-slate-400">
              بوم سه‌بعدی و تایمر سؤال در حالت فریز قرار دارند
            </p>
          </div>
        </div>

        <div className="grid gap-2">
          <button
            type="button"
            onClick={onResume}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-400 px-4 py-2.5 text-xs font-black text-slate-950 shadow-md transition hover:brightness-110"
          >
            <Play className="size-4 fill-current" />
            ادامهٔ مأموریت
          </button>

          {onToggleFullscreen && (
            <button
              type="button"
              onClick={onToggleFullscreen}
              aria-pressed={isFullscreen}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-cyan-400/35 bg-cyan-500/10 px-4 py-2.5 text-xs font-bold text-cyan-200 transition hover:bg-cyan-500/20"
            >
              {isFullscreen ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
              {isFullscreen ? "خروج از حالت تمام‌صفحه" : "نمای تمام‌صفحه"}
            </button>
          )}

          <button
            type="button"
            onClick={() => onToggleMusic(!musicEnabled)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-slate-200 transition hover:bg-white/10"
          >
            {musicEnabled ? (
              <Volume2 className="size-4 text-cyan-300" />
            ) : (
              <VolumeX className="size-4 text-slate-400" />
            )}
            {musicEnabled ? "موسیقی سنتزویو: روشن" : "موسیقی سنتزویو: خاموش"}
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-amber-400/35 bg-amber-500/10 px-4 py-2.5 text-xs font-bold text-amber-200 transition hover:bg-amber-500/20"
          >
            <RotateCcw className="size-4" />
            شروع مجدد مأموریت
          </button>

          <button
            type="button"
            onClick={onExitSetup}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-slate-300 transition hover:bg-white/10"
          >
            <Settings2 className="size-4" />
            بازگشت به تنظیمات مأموریت
          </button>
        </div>
      </div>
    </div>
  );
});
