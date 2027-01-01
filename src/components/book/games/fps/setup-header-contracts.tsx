"use client";

/**
 * setup-header-contracts.tsx — هدر مأموریت، قراردادهای تاکتیکی روزانه (`V5-FPS-9.1`)، انتخاب درس و حالت بازی
 * تفکیک‌شده از `setup-panel.tsx` برای رعایت اصل تک‌مسئولیتی و سقف حجم کد (≤195 خط).
 */

import { memo } from "react";
import { Crosshair, Flame, Layers, MessageSquare, Sparkles, SpellCheck, Target as TargetIcon, Trophy, Volume2, Zap } from "lucide-react";
import { FpsLesson as Lesson, Mode } from "./types";
import { ALL_LESSONS } from "./constants";
import { getDailyContracts, type DailyContractProgress } from "./contracts";

const MODE_OPTIONS = [
  { id: "word-hunt" as Mode, title: "شکار واژه", desc: "معنی فارسی را ببین و به معادل انگلیسی شلیک کن", icon: TargetIcon },
  { id: "quiz-shot" as Mode, title: "تیراندازی کنکوری", desc: "سؤال چهارگزینه‌ای گرامر و واژگان در میدان نبرد", icon: Zap },
  { id: "listening-hunt" as Mode, title: "شکار شنیداری", desc: "به تلفظ انگلیسی گوش بده و املای درست را بزن", icon: Volume2 },
  { id: "rapid-fire" as Mode, title: "رگبار سرعتی", desc: "۲۴ واژهٔ پیاپی با زمان کوتاه‌تر برای رکوردشکنی", icon: Flame },
  { id: "sentence-chain" as Mode, title: "زنجیرهٔ جمله (مکالمه)", desc: "کلمات مکالمهٔ کتاب را به ترتیب ۱ → ۲ → ۳ شکار کن تا جمله ساخته شود", icon: Layers },
  { id: "synonym-clash" as Mode, title: "نبرد مترادف و متضاد", desc: "تشخیص سریع Synonym (=) و Antonym (≠) واژگان کلیدی کتاب", icon: Sparkles },
  { id: "spelling-sniper" as Mode, title: "اسنایپ املایی", desc: "بخش‌های املایی واژه را به ترتیب از چپ به راست شکار کن", icon: SpellCheck },
  { id: "dialogue-reflex" as Mode, title: "واکنش سریع مکالمه", desc: "جملهٔ گویندهٔ اول را بشنو و پاسخ درست مکالمه را هدف بگیر", icon: MessageSquare },
] as const;

export interface SetupHeaderContractsProps {
  lessons: Lesson[];
  lessonFilter: number;
  mode: Mode;
  dailyProgress: DailyContractProgress;
  tacticalXp: number;
  bestScore: number;
  showContracts?: boolean;
  hideHeroHeader?: boolean;
  onSelectLesson: (n: number) => void;
  onSelectMode: (m: Mode) => void;
}

export const SetupHeaderContracts = memo(function SetupHeaderContracts({
  lessons,
  lessonFilter,
  mode,
  dailyProgress,
  tacticalXp,
  bestScore,
  showContracts = true,
  hideHeroHeader = false,
  onSelectLesson,
  onSelectMode,
}: SetupHeaderContractsProps) {
  const dailyContracts = getDailyContracts(dailyProgress.dateKey || undefined);

  return (
    <>
      {!hideHeroHeader && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-rose-500 text-slate-950 shadow-lg shadow-amber-500/25">
              <Crosshair className="size-6" />
            </span>
            <div>
              <h3 className="text-lg font-black sm:text-xl">شوتر سه‌بعدی شکار واژه</h3>
              <p className="text-xs text-slate-300">
                هدف درست را بشناس، نشانه‌گیری کن و در میدان سه‌بعدی شلیک کن
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-500/15 px-3 py-1 text-xs font-extrabold text-cyan-300">
              <Sparkles className="size-3.5" />
              تجربهٔ تاکتیکی: {tacticalXp} XP
            </div>
            {bestScore > 0 && (
              <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/15 px-3.5 py-1 text-xs font-extrabold text-amber-300">
                <Trophy className="size-3.5" />
                رکورد این حالت: {bestScore}
              </div>
            )}
          </div>
        </div>
      )}

      {/* قراردادهای تاکتیکی روزانه (قابل‌نمایش در بخش پیشرفته برای خلوت ماندن شروع سریع) */}
      {showContracts && (
        <div className="rounded-2xl border border-cyan-500/25 bg-slate-900/75 p-3.5">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-cyan-300">
              <Trophy className="size-3.5" />
              قراردادهای تاکتیکی امروز (۳ مأموریت روزانه):
            </p>
            <span className="text-[11px] font-bold text-slate-400">
              تکمیل‌شده: {dailyProgress.completedIds.length} / {dailyContracts.length}
            </span>
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            {dailyContracts.map((c) => {
              const val = Math.min(c.target, dailyProgress.values[c.id] ?? 0);
              const done = dailyProgress.completedIds.includes(c.id) || val >= c.target;
              const pct = Math.round((val / Math.max(1, c.target)) * 100);
              return (
                <div
                  key={c.id}
                  className={`rounded-xl border p-2.5 transition ${
                    done ? "border-emerald-400/50 bg-emerald-500/15" : "border-white/10 bg-white/5"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 text-xs font-black">
                    <span className="text-white">{c.icon} {c.titleFa}</span>
                    <span className={`rounded px-1.5 py-0.5 text-[10px] font-extrabold ${done ? "bg-emerald-400 text-slate-950" : "bg-cyan-500/20 text-cyan-300"}`}>
                      {done ? "✓ انجام شد" : `+${c.rewardXp} XP`}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-300">{c.descFa}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
                      <div className={`h-full transition-all ${done ? "bg-emerald-400" : "bg-cyan-400"}`} style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-[10px] font-bold text-slate-300">{val}/{c.target}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ۱. انتخاب درس */}
      <div>
        <p className="mb-2 text-xs font-bold text-slate-300">۱. انتخاب محدودهٔ درس:</p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onSelectLesson(ALL_LESSONS)}
            className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
              lessonFilter === ALL_LESSONS
                ? "bg-amber-400 text-slate-950 shadow-md shadow-amber-500/30"
                : "border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"
            }`}
          >
            همهٔ درس‌ها ({lessons.length})
          </button>
          {lessons.map((l) => (
            <button
              key={l.number}
              type="button"
              onClick={() => onSelectLesson(l.number)}
              className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                lessonFilter === l.number
                  ? "bg-amber-400 text-slate-950 shadow-md shadow-amber-500/30"
                  : "border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"
              }`}
            >
              درس {l.number}: {l.titleFa}
            </button>
          ))}
        </div>
      </div>

      {/* ۲. انتخاب حالت مأموریت */}
      <div>
        <p className="mb-2 text-xs font-bold text-slate-300">۲. حالت مأموریت (۸ سبک آموزشی و کنکوری):</p>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {MODE_OPTIONS.map((m) => {
            const Icon = m.icon;
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectMode(m.id)}
                className={`flex flex-col items-start gap-1.5 rounded-2xl border p-3.5 text-right transition ${
                  active ? "border-sky-400 bg-sky-500/20 shadow-lg shadow-sky-500/15" : "border-white/10 bg-white/5 hover:border-white/25 hover:bg-white/10"
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-black">
                  <Icon className={`size-4 ${active ? "text-sky-300" : "text-slate-400"}`} />
                  {m.title}
                </div>
                <p className="text-[11px] leading-relaxed text-slate-300">{m.desc}</p>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
});
