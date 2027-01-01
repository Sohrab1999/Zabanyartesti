import { memo } from "react";
import { CheckCircle2, Sparkles, XCircle } from "lucide-react";
import type { PerkSpec } from "../perks";
import type { FeedbackState, SceneBridge } from "../types";

export interface HudPerkDraftProps {
  wave: number;
  perkDraft: PerkSpec[] | null;
  onSelectPerk: (perk: PerkSpec) => void;
  onSkipPerk?: () => void;
}

/** مودال متمرکز انتخاب ارتقا بین موج‌ها (تایمر و قفل ماوس خودکار آزاد می‌شوند · بدون `backdrop-blur`) */
export const HudPerkDraft = memo(function HudPerkDraft({
  wave,
  perkDraft,
  onSelectPerk,
  onSkipPerk,
}: HudPerkDraftProps) {
  if (!perkDraft || perkDraft.length === 0) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`انتخاب ارتقای موج ${wave}`}
      className="pointer-events-auto absolute inset-0 z-30 flex items-center justify-center bg-slate-950/84 p-4"
    >
      <div className="w-full max-w-2xl space-y-4 rounded-3xl border border-emerald-400/45 bg-slate-900/95 p-5 text-white shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex size-10 items-center justify-center rounded-2xl bg-emerald-400/20 text-emerald-300">
              <Sparkles className="size-5" />
            </span>
            <div>
              <h3 className="text-base font-black">پاداش ورود به موج {wave}</h3>
              <p className="text-[11px] text-slate-300">
                تایمر متوقف است — یک ارتقا را با کلیک یا کلیدهای <kbd className="rounded bg-white/10 px-1 font-mono text-emerald-200">1</kbd> تا <kbd className="rounded bg-white/10 px-1 font-mono text-emerald-200">3</kbd> انتخاب کن
              </p>
            </div>
          </div>
          {onSkipPerk && (
            <button
              type="button"
              onClick={onSkipPerk}
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold text-slate-300 transition hover:bg-white/15 hover:text-white"
            >
              ادامه بدون انتخاب
            </button>
          )}
        </div>

        <div className="grid gap-2.5 sm:grid-cols-3">
          {perkDraft.map((pk, idx) => (
            <button
              key={pk.id}
              type="button"
              onClick={() => onSelectPerk(pk)}
              className={`flex flex-col items-start gap-1.5 rounded-2xl border p-3.5 text-right transition hover:scale-[1.02] ${pk.colorClass}`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="text-sm font-black">{pk.badge}</span>
                <span className="rounded-md bg-black/45 px-2 py-0.5 font-mono text-[11px] font-black text-white">
                  کلید {idx + 1}
                </span>
              </div>
              <div className="text-xs font-black text-white">{pk.titleFa}</div>
              <p className="text-[11px] leading-relaxed text-slate-200/90">{pk.descFa}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
});

export interface HudFeedbackBannerProps {
  praise: string;
  feedback: FeedbackState | null;
  offscreen: SceneBridge["screenHints"];
}

export const HudFeedbackBanner = memo(function HudFeedbackBanner({
  praise,
  feedback,
  offscreen,
}: HudFeedbackBannerProps) {
  return (
    <>
      <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        {offscreen.map((h) => {
          const isGold = h.isGolden;
          const baseCls = isGold
            ? "border-amber-300 bg-amber-400/90 text-slate-950 shadow-amber-400/50"
            : "border-sky-300/80 bg-sky-500/85 text-white shadow-sky-500/40";
          if (h.side === "left") {
            return (
              <div
                key={h.id}
                style={{ top: `${(1 - (h.y + 1) / 2) * 76 + 12}%` }}
                className={`absolute left-2 flex -translate-y-1/2 items-center gap-1 rounded-full border px-2 py-1 text-[10px] font-black shadow-lg ${baseCls}`}
              >
                ◀ {isGold ? "★ طلایی" : "هدف"}
              </div>
            );
          }
          if (h.side === "right") {
            return (
              <div
                key={h.id}
                style={{ top: `${(1 - (h.y + 1) / 2) * 76 + 12}%` }}
                className={`absolute right-2 flex -translate-y-1/2 items-center gap-1 rounded-full border px-2 py-1 text-[10px] font-black shadow-lg ${baseCls}`}
              >
                {isGold ? "★ طلایی" : "هدف"} ▶
              </div>
            );
          }
          return null;
        })}
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-14 z-20 flex flex-col items-center gap-2 px-3">
        {praise && !feedback && (
          <div className="rounded-full border border-emerald-400/40 bg-emerald-950/90 px-4 py-1 text-xs font-black text-emerald-200 shadow-lg">
            {praise}
          </div>
        )}
        {feedback && (
          <div
            className={`max-w-lg rounded-2xl border px-4 py-2.5 text-center shadow-2xl ${
              feedback.kind === "hit"
                ? "border-emerald-400/60 bg-emerald-950/95 text-emerald-100"
                : "border-rose-400/60 bg-rose-950/95 text-rose-100"
            }`}
          >
            <div className="flex items-center justify-center gap-2 text-sm font-black">
              {feedback.kind === "hit" ? (
                <CheckCircle2 className="size-4 text-emerald-300" />
              ) : (
                <XCircle className="size-4 text-rose-300" />
              )}
              <span dir="auto">{feedback.word}</span>
              {feedback.points > 0 && (
                <span className="rounded-md bg-emerald-400/20 px-2 py-0.5 text-xs text-emerald-200">
                  +{feedback.points} {feedback.headshot ? "🎯 هدشات" : ""}
                </span>
              )}
            </div>
            <p dir="auto" className="mt-0.5 text-xs text-slate-200">
              {feedback.answer}
            </p>
            {feedback.explain && (
              <p dir="auto" className="mt-1 text-[11px] text-slate-300">
                💡 {feedback.explain}
              </p>
            )}
          </div>
        )}
      </div>
    </>
  );
});
