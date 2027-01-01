import { memo } from "react";
import { Award, Flame, RotateCcw, Sparkles, Volume2 } from "lucide-react";
import { MAPS } from "../maps";
import { WEAPONS } from "../weapons";
import { calcGrade, computeCombatCommendations, computeSkillRadar, modeLabel } from "../helpers";
import type { MapId, Mode as ModeId, WeaponId } from "../types";
import type { DoneStats, WrongWordEntry } from "../hooks/fps-bridge-init";

export interface HudDoneReportProps {
  score: number; accuracy: number; bestCombo: number; correctCount: number;
  poolLength: number; wave: number; survive: boolean; mapId: MapId;
  weaponId: WeaponId; mode: ModeId; challengeCode: string;
  doneStats: DoneStats; wrongList: WrongWordEntry[];
  onRestart: () => void; onChangeSetup: () => void; onSpeak: (text: string) => void;
}

export const HudDoneReport = memo(function HudDoneReport({
  score, accuracy, bestCombo, correctCount, poolLength, wave, survive,
  mapId, weaponId, mode, challengeCode, doneStats, wrongList,
  onRestart, onChangeSetup, onSpeak,
}: HudDoneReportProps) {
  const grade = calcGrade(accuracy, bestCombo);
  const commendations = computeCombatCommendations({
    acc: accuracy, headshots: doneStats.headshots, cagesShot: doneStats.cagesShot,
    jammersShot: doneStats.jammersShot, bestCombo,
    redemptionCleared: doneStats.redemptionCleared, airborneHits: doneStats.airborneHits,
  });
  const radarAxes = computeSkillRadar({
    acc: accuracy, bestCombo, headshots: doneStats.headshots,
    mode, correctCount, totalQuestions: poolLength,
  });

  const radarPointsStr = radarAxes
    .map((ax, i) => {
      const angle = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      const r = (ax.value / 100) * 62;
      return `${(90 + Math.cos(angle) * r).toFixed(1)},${(90 + Math.sin(angle) * r).toFixed(1)}`;
    })
    .join(" ");

  const kpiCards = [
    { label: "امتیاز کل", val: score, cls: "text-amber-300" },
    { label: "دقت تیراندازی", val: `${accuracy}٪`, cls: "text-emerald-300" },
    { label: "بهترین کمبو", val: `${bestCombo}×`, cls: "text-sky-300" },
    { label: "هدشات‌ها 🎯", val: doneStats.headshots, cls: "text-yellow-300" },
    { label: "تهدید هوایی منهدم", val: doneStats.cagesShot + doneStats.jammersShot, cls: "text-orange-300" },
    {
      label: "شکار موفق",
      val: survive ? `${correctCount} (موج ${wave})` : `${correctCount} / ${poolLength}`,
      cls: "text-violet-300",
    },
  ];

  return (
    <div className="space-y-5 rounded-3xl border border-slate-200/80 bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950 p-6 text-white shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="flex items-center gap-4">
          <div className={`flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br ${grade.color} text-3xl font-black text-slate-950 shadow-lg`}>
            {grade.letter}
          </div>
          <div>
            <span className="text-xs font-bold text-amber-300">گزارش پایان مأموریت · نسل ۵</span>
            <h3 className="text-xl font-black">{grade.title}</h3>
            <p className="text-xs text-slate-300">
              میدان: {MAPS[mapId]?.name} · سلاح: {WEAPONS[weaponId]?.name} · حالت: {modeLabel(mode)}
              {challengeCode ? ` · کد چالش: ${challengeCode}` : ""}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center gap-1.5 rounded-2xl bg-amber-400 px-4 py-2.5 text-xs font-black text-slate-950 shadow-md transition hover:brightness-110"
          >
            <RotateCcw className="size-4" />
            مأموریت دوباره
          </button>
          <button
            type="button"
            onClick={onChangeSetup}
            className="inline-flex items-center gap-1.5 rounded-2xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/20"
          >
            تغییر تنظیمات
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
        {kpiCards.map((c) => (
          <div key={c.label} className="rounded-2xl border border-white/10 bg-white/5 p-3.5 text-center">
            <div className="text-xs text-slate-400">{c.label}</div>
            <div className={`mt-1 text-2xl font-black ${c.cls}`}>{c.val}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col items-center justify-center rounded-2xl border border-cyan-400/25 bg-slate-900/75 p-4">
          <h4 className="mb-2 inline-flex items-center gap-1.5 text-xs font-black text-cyan-300">
            <Sparkles className="size-4" />
            نمودار راداری ۵ محورهٔ عملکرد زبانی و تاکتیکی
          </h4>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <svg width={180} height={180} viewBox="0 0 180 180" className="overflow-visible">
              {[20, 40, 62].map((rad) => (
                <circle key={rad} cx={90} cy={90} r={rad} fill="none" stroke="rgba(148,163,184,0.2)" strokeWidth={1} />
              ))}
              {radarAxes.map((ax, i) => {
                const angle = -Math.PI / 2 + (i * Math.PI * 2) / 5;
                return (
                  <line
                    key={ax.key} x1={90} y1={90}
                    x2={90 + Math.cos(angle) * 62} y2={90 + Math.sin(angle) * 62}
                    stroke="rgba(148,163,184,0.25)" strokeWidth={1}
                  />
                );
              })}
              <polygon points={radarPointsStr} fill="rgba(34,211,238,0.28)" stroke="#22d3ee" strokeWidth={2} />
            </svg>
            <div className="space-y-1.5 text-xs">
              {radarAxes.map((ax) => (
                <div key={ax.key} className="flex items-center justify-between gap-3">
                  <span className="text-slate-300">{ax.labelFa}:</span>
                  <span className="font-mono font-black text-cyan-300">{ax.value}٪</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-amber-400/25 bg-slate-900/75 p-4">
          <h4 className="mb-2.5 inline-flex items-center gap-1.5 text-xs font-black text-amber-300">
            <Award className="size-4" />
            مدال‌ها و نشان‌های افتخار کسب‌شده در این عملیات:
          </h4>
          {commendations.length === 0 ? (
            <p className="text-xs leading-relaxed text-slate-400">
              برای کسب مدال‌های ویژهٔ افتخار، دقت بالای ۸۵٪ با ۳ هدشات، کمبوی ۶×، یا انهدام ۲ قفس/ریزپهپاد در هوا را هدف بگیرید!
            </p>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              {commendations.map((b) => (
                <div key={b.id} className={`rounded-xl border p-2.5 ${b.colorClass}`}>
                  <div className="text-xs font-black">{b.icon} {b.titleFa}</div>
                  <p className="mt-0.5 text-[11px] opacity-90">{b.descFa}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {wrongList.length > 0 && (
        <div className="space-y-2 rounded-2xl border border-rose-500/30 bg-rose-950/30 p-4">
          <h4 className="flex items-center gap-1.5 text-xs font-black text-rose-300">
            <Flame className="size-4" />
            واژه‌هایی که نیاز به مرور دارند ({wrongList.length}):
          </h4>
          <div className="grid gap-2 sm:grid-cols-2">
            {wrongList.map((w, i) => (
              <div key={i} className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-900/75 px-3 py-2 text-xs">
                <div>
                  <span dir="auto" className="font-bold text-slate-200">{w.prompt}</span>
                  <span className="mx-1.5 text-slate-500">→</span>
                  <span dir="auto" className="font-black text-emerald-300">{w.correct}</span>
                  <div className="text-[10px] text-rose-300/80">انتخاب شما: {w.picked}</div>
                </div>
                <button
                  type="button"
                  onClick={() => onSpeak(w.correct)}
                  aria-label={`تلفظ ${w.correct}`}
                  className="rounded-lg bg-white/10 p-1.5 text-sky-300 hover:bg-white/20"
                >
                  <Volume2 className="size-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
});
