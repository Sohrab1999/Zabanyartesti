"use client";

/**
 * کارت سؤال شناور (لنگر اصلی تمرکز بازیکن در بالای مرکز میدان)
 * + بازصادرات `HudTapStrip` از `hud/hud-tap-strip.tsx` برای حفظ سازگاری و سقف ≤۱۵۰ خط.
 */

import { memo } from "react";
import { Volume2 } from "lucide-react";
import { FpsQuestion, Mode } from "./types";
import { computeUrgencyTone, resolveModeActionHint } from "./game-flow-state";

export { HudTapStrip, type HudTapStripProps } from "./hud/hud-tap-strip";

export interface HudQuestionCardProps {
  q: FpsQuestion;
  mode: Mode;
  chainStep: number;
  spellStep?: number;
  qLeft?: number;
  qTotal?: number;
  onSpeak: (text: string) => void;
}

export const HudQuestionCard = memo(function HudQuestionCard({
  q,
  mode,
  chainStep,
  spellStep = 0,
  qLeft,
  qTotal = 12,
  onSpeak,
}: HudQuestionCardProps) {
  const actionHint = resolveModeActionHint(mode);
  const showTimer = typeof qLeft === "number";
  const pct = showTimer ? Math.max(0, Math.min(100, Math.round((qLeft / Math.max(1, qTotal)) * 100))) : 100;
  const urgency = showTimer ? computeUrgencyTone(qLeft, qTotal) : "calm";
  const barCls =
    urgency === "urgent" ? "bg-rose-500" : urgency === "warn" ? "bg-amber-400" : "bg-emerald-400";

  return (
    <div className="pointer-events-none mx-auto mt-1 w-full max-w-xl px-2 sm:px-3">
      <div className="pointer-events-auto overflow-hidden rounded-2xl border border-amber-300/35 bg-slate-950/92 text-center shadow-xl">
        <div className="px-3 py-1.5 sm:px-4 sm:py-2">
          <div className="mb-0.5 flex items-center justify-center gap-2 text-[10px] font-black">
            <span className="text-amber-300">{actionHint}</span>
            {showTimer && (
              <span
                className={`rounded px-1.5 py-0.5 font-mono tabular-nums ${
                  urgency === "urgent"
                    ? "animate-pulse bg-rose-500/25 text-rose-200"
                    : urgency === "warn"
                      ? "bg-amber-500/20 text-amber-200"
                      : "bg-white/10 text-slate-200"
                }`}
                dir="ltr"
              >
                {Math.max(0, Math.ceil(qLeft))}s
              </span>
            )}
          </div>

          <div className="flex items-center justify-center gap-2">
            {q.speakText && (
              <button
                type="button"
                onClick={() => onSpeak(q.speakText!)}
                aria-label="پخش تلفظ واژه"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-500/25 text-sky-300 ring-1 ring-sky-400/40 transition hover:bg-sky-500/40"
                title="پخش دوبارهٔ تلفظ"
              >
                <Volume2 className="size-4" />
              </button>
            )}
            {mode === "synonym-clash" && q.relKind && (
              <span
                className={`rounded-lg border px-2 py-0.5 text-[11px] font-black ${
                  q.relKind === "synonym"
                    ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
                    : "border-rose-400/50 bg-rose-500/20 text-rose-200"
                }`}
              >
                {q.relKind === "synonym" ? "= مترادف" : "≠ متضاد"}
              </span>
            )}
            <p dir="auto" className="line-clamp-2 text-sm font-black tracking-tight text-white sm:text-lg">
              {q.prompt}
            </p>
          </div>

          {mode === "sentence-chain" && q.chainTokens && (
            <div dir="ltr" className="mt-1.5 flex flex-wrap items-center justify-center gap-1 border-t border-white/10 pt-1.5">
              {q.chainTokens.map((tok, idx) => {
                const done = idx < chainStep;
                const next = idx === chainStep;
                return (
                  <span
                    key={idx}
                    className={`rounded-md px-2 py-0.5 text-xs font-extrabold transition ${
                      done
                        ? "bg-emerald-500/30 text-emerald-200 ring-1 ring-emerald-400/60"
                        : next
                          ? "animate-pulse bg-cyan-500/25 text-cyan-200 ring-1 ring-cyan-400/60"
                          : "bg-white/5 text-slate-500"
                    }`}
                  >
                    {done ? tok : next ? `${idx + 1}. ؟` : "···"}
                  </span>
                );
              })}
            </div>
          )}

          {mode === "spelling-sniper" && q.spellChunks && (
            <div dir="ltr" className="mt-1.5 flex flex-wrap items-center justify-center gap-1 border-t border-white/10 pt-1.5">
              {q.spellChunks.map((chunk, idx) => {
                const done = idx < spellStep;
                const next = idx === spellStep;
                return (
                  <span
                    key={idx}
                    className={`rounded-md px-2.5 py-0.5 font-mono text-xs font-black transition ${
                      done
                        ? "bg-emerald-500/30 text-emerald-200 ring-1 ring-emerald-400/60"
                        : next
                          ? "animate-pulse bg-amber-500/25 text-amber-200 ring-1 ring-amber-400/60"
                          : "bg-white/5 text-slate-500"
                    }`}
                  >
                    {done ? chunk : next ? `[بخش ${idx + 1}]` : "___"}
                  </span>
                );
              })}
            </div>
          )}
        </div>

        {showTimer && (
          <div className="h-1 w-full bg-slate-800">
            <div className={`h-full transition-all duration-200 ${barCls}`} style={{ width: `${pct}%` }} />
          </div>
        )}
      </div>
    </div>
  );
});
