"use client";

/**
 * setup-controls-footer.tsx — اسلایدرهای حساسیت/FOV، تنظیمات گرافیک/موسیقی/ژیروسکوپ، کد چالش و دکمهٔ شروع
 * تفکیک‌شده از `setup-panel.tsx` برای رعایت اصل تک‌مسئولیتی و سقف حجم کد (≤195 خط).
 */

import { memo } from "react";
import { Crosshair, Gamepad2, Infinity as InfinityIcon, Music, RotateCcw, Sliders } from "lucide-react";
import { MapId, Mode } from "./types";
import { FOV_DEF, FOV_MAX, FOV_MIN, type Quality, SENS_DEF, SENS_MAX, SENS_MIN } from "./constants";
import type { GraphicsProfile } from "./prefs-storage";
import { generateChallengeCode, normalizeChallengeCode } from "./contracts";
import { SetupGraphicsOptions } from "./setup-graphics-options";

export interface SetupControlsFooterProps {
  lessonFilter: number;
  mode: Mode;
  mapId: MapId;
  sens: number;
  fov: number;
  quality: Quality;
  musicEnabled: boolean;
  gyroEnabled: boolean;
  tapMode: boolean;
  survive: boolean;
  challengeCode: string;
  poolSize: number;
  onChangeSens: (v: number) => void;
  onChangeFov: (v: number) => void;
  onSelectQuality: (q: Quality) => void;
  onSelectMusic: (on: boolean) => void;
  onSelectGyro: (on: boolean) => void;
  onSelectTap: (t: boolean) => void;
  onSelectSurvive: (on: boolean) => void;
  onChangeChallengeCode: (code: string) => void;
  onStart: () => void;
  graphicsProfile?: GraphicsProfile; bloomEnabled?: boolean; godRaysEnabled?: boolean;
  onSelectGraphicsProfile?: (p: GraphicsProfile) => void; onSelectBloom?: (on: boolean) => void; onSelectGodRays?: (on: boolean) => void;
}

export const SetupControlsFooter = memo(function SetupControlsFooter({
  lessonFilter, mode, mapId, sens, fov, quality, musicEnabled, gyroEnabled, tapMode, survive, challengeCode, poolSize,
  onChangeSens, onChangeFov, onSelectQuality, onSelectMusic, onSelectGyro, onSelectTap, onSelectSurvive, onChangeChallengeCode, onStart,
  graphicsProfile = "auto", bloomEnabled = true, godRaysEnabled = true, onSelectGraphicsProfile, onSelectBloom, onSelectGodRays,
}: SetupControlsFooterProps) {
  return (
    <>
      <div className="grid gap-3 rounded-2xl border border-white/10 bg-white/5 p-3.5 sm:grid-cols-2">
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
            <span className="inline-flex items-center gap-1.5 text-slate-200">
              <Sliders className="size-3.5 text-sky-400" />
              حساسیت چرخش نگاه:
            </span>
            <span className="rounded-md bg-sky-500/20 px-2 py-0.5 font-mono text-[11px] font-extrabold text-sky-300">
              {sens.toFixed(1)}×
            </span>
          </div>
          <input
            type="range" min={SENS_MIN} max={SENS_MAX} step={0.1} value={sens}
            onChange={(e) => onChangeSens(Number(e.target.value))}
            aria-label="حساسیت چرخش نگاه"
            className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-sky-400"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
            <span className="inline-flex items-center gap-1.5 text-slate-200">
              <Sliders className="size-3.5 text-amber-400" />
              زاویهٔ دید دوربین (FOV):
            </span>
            <span className="rounded-md bg-amber-500/20 px-2 py-0.5 font-mono text-[11px] font-extrabold text-amber-300">
              {fov}°
            </span>
          </div>
          <input
            type="range" min={FOV_MIN} max={FOV_MAX} step={2} value={fov}
            onChange={(e) => onChangeFov(Number(e.target.value))}
            aria-label="زاویهٔ دید دوربین"
            className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-amber-400"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 sm:col-span-2">
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <SetupGraphicsOptions
              quality={quality} graphicsProfile={graphicsProfile} bloomEnabled={bloomEnabled} godRaysEnabled={godRaysEnabled}
              onSelectQuality={onSelectQuality} onSelectGraphicsProfile={onSelectGraphicsProfile} onSelectBloom={onSelectBloom} onSelectGodRays={onSelectGodRays}
            />
            <button
              type="button" onClick={() => onSelectMusic(!musicEnabled)}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-extrabold transition ${
                musicEnabled ? "bg-fuchsia-400 text-slate-950" : "border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
              }`}
            >
              <Music className="size-3" />
              {musicEnabled ? "موسیقی سنتزویو: روشن" : "موسیقی سنتزویو: خاموش"}
            </button>
            <button
              type="button" onClick={() => onSelectGyro(!gyroEnabled)}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-extrabold transition ${
                gyroEnabled ? "bg-cyan-400 text-slate-950" : "border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
              }`}
            >
              <Gamepad2 className="size-3" />
              {gyroEnabled ? "ژیروسکوپ: فعال" : "ژیروسکوپ: خاموش"}
            </button>
          </div>
          {(sens !== SENS_DEF || fov !== FOV_DEF) && (
            <button
              type="button"
              onClick={() => { onChangeSens(SENS_DEF); onChangeFov(FOV_DEF); }}
              className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-bold text-slate-300 transition hover:bg-white/15 hover:text-white"
            >
              <RotateCcw className="size-3" />
              بازنشانی به پیش‌فرض
            </button>
          )}
        </div>
      </div>

      {/* کد چالش رقابتی بذرگذاری‌شده (V5-FPS-9.3) */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-white/5 p-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-extrabold text-amber-300">🎲 کد چالش رقابتی (هم‌سؤال با دوستان):</span>
          <input
            type="text" dir="ltr" maxLength={6} placeholder="اختیاری (مثلاً V5A9K2)" value={challengeCode}
            onChange={(e) => onChangeChallengeCode(normalizeChallengeCode(e.target.value))}
            aria-label="کد چالش رقابتی ۶ کاراکتری"
            className="w-40 rounded-xl border border-white/20 bg-slate-950/90 px-3 py-1.5 text-center font-mono text-xs font-black tracking-widest text-amber-300 placeholder:font-sans placeholder:tracking-normal placeholder:text-slate-500"
          />
          <button
            type="button" onClick={() => onChangeChallengeCode(generateChallengeCode(lessonFilter, mode, mapId))}
            className="rounded-xl border border-amber-400/40 bg-amber-500/15 px-3 py-1.5 text-xs font-extrabold text-amber-200 transition hover:bg-amber-500/25"
          >
            تولید کد ۶ رقمی
          </button>
          {challengeCode && (
            <button
              type="button" onClick={() => onChangeChallengeCode("")}
              className="rounded-xl border border-white/15 bg-white/5 px-2.5 py-1.5 text-[11px] font-bold text-slate-300 hover:bg-white/10"
            >
              پاک کردن
            </button>
          )}
        </div>
        <span className="text-[11px] text-slate-400">
          با وارد کردن کد یکسان، ترتیب سؤالات و گزینه‌ها برای هر دو بازیکن ۱۰۰٪ برابر می‌شود.
        </span>
      </div>

      {/* راهنمای کلیدهای تاکتیکی نسل هفتم (اسکوپ، زوم متغیر، حبس نفس و پرش دوگانه) */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-emerald-400/25 bg-emerald-950/20 px-3.5 py-2.5 text-[11px] text-slate-200">
        <span className="font-black text-emerald-300">🎯 کنترل‌های نسل ۷:</span>
        <span>اسکوپ (ADS): <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-amber-200">Right-Click / F</kbd></span>
        <span>سطح زوم (1.5×–4.5×): <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-cyan-200">Scroll / Z</kbd></span>
        <span>حبس نفس در اسکوپ: <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-sky-200">Hold Shift</kbd></span>
        <span>شلیک پیوسته/ترک‌پد: <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-rose-200">Left-Click / J</kbd></span>
        <span>پرش دوگانه: <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-violet-200">Space ×2</kbd></span>
      </div>

      {/* حالت تپ ساده + بقا + دکمهٔ شروع */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 p-3.5">
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex cursor-pointer items-center gap-2.5 text-xs font-bold text-slate-200">
            <input type="checkbox" checked={tapMode} onChange={(e) => onSelectTap(e.target.checked)} className="size-4 rounded accent-amber-400" />
            حالت تپ ساده (مناسب موبایل — بدون قفل ماوس؛ ضربهٔ مستقیم روی هدف)
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-violet-200">
            <input type="checkbox" checked={survive} onChange={(e) => onSelectSurvive(e.target.checked)} className="size-4 rounded accent-violet-400" />
            <InfinityIcon className="size-4 text-violet-300" />
            حالت بی‌پایان (بقا — بازی تا اتمام قلب‌ها ادامه دارد)
          </label>
        </div>

        <button
          type="button" disabled={poolSize === 0} onClick={onStart}
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-400 to-rose-500 px-6 py-3 text-sm font-black text-slate-950 shadow-lg shadow-amber-500/30 transition hover:brightness-110 disabled:opacity-40"
        >
          <Crosshair className="size-4" />
          ورود به میدان نبرد ({survive ? "∞ بقا" : `${poolSize} سؤال`})
        </button>
      </div>
    </>
  );
});
