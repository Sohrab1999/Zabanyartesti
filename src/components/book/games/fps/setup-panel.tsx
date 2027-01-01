"use client";

/**
 * setup-panel.tsx — صفحهٔ تنظیم مأموریت بازی شوتر (Setup Phase) با جریان شفاف شروع سریع (`Quick Start`)
 * دکمهٔ اصلی «شروع مأموریت» و انتخاب سبک کنترل (نشانه‌روی سه‌بعدی / کلیک ساده) بدون اسکرول در بالای صفحه قرار دارند؛
 * تنظیمات پیشرفته (قراردادهای روزانه، پوسته، حساسیت، FOV، کد چالش و بقا) در کشوی جمع‌شونده تفکیک شده‌اند.
 */

import { memo, useState } from "react";
import { ChevronDown, ChevronUp, Crosshair, Hand, MousePointerClick, Sliders, Sparkles } from "lucide-react";
import { FpsLesson as Lesson, MapId, Mode, WeaponId, WeaponSkinId } from "./types";
import type { Difficulty, Quality } from "./constants";
import type { DailyContractProgress } from "./contracts";
import type { GraphicsProfile, MasteryRecord } from "./prefs";
import { MAPS } from "./maps";
import { WEAPONS } from "./weapons";
import { modeLabel } from "./helpers";
import { SetupHeaderContracts } from "./setup-header-contracts";
import { SetupLoadoutSection } from "./setup-loadout-section";
import { SetupControlsFooter } from "./setup-controls-footer";

export interface SetupPanelProps {
  lessons: Lesson[];
  lessonFilter: number;
  mode: Mode;
  tapMode: boolean;
  mapId: MapId;
  weaponId: WeaponId;
  skinId: WeaponSkinId;
  sens: number;
  fov: number;
  quality: Quality;
  difficulty: Difficulty;
  survive: boolean;
  musicEnabled: boolean;
  gyroEnabled: boolean;
  dailyProgress: DailyContractProgress;
  tacticalXp: number;
  mapRecords: Partial<Record<MapId, MasteryRecord>>;
  weaponRecords: Partial<Record<WeaponId, MasteryRecord>>;
  challengeCode: string;
  onChangeChallengeCode: (code: string) => void;
  bestScore: number;
  poolSize: number;
  onSelectLesson: (n: number) => void;
  onSelectMode: (m: Mode) => void;
  onSelectTap: (t: boolean) => void;
  onSelectMap: (m: MapId) => void;
  onSelectWeapon: (w: WeaponId) => void;
  onSelectSkin: (s: WeaponSkinId) => void;
  onChangeSens: (v: number) => void;
  onChangeFov: (v: number) => void;
  onSelectQuality: (q: Quality) => void;
  onSelectDifficulty: (d: Difficulty) => void;
  onSelectSurvive: (on: boolean) => void;
  onSelectMusic: (on: boolean) => void;
  onSelectGyro: (on: boolean) => void;
  onStart: () => void;
  graphicsProfile?: GraphicsProfile; bloomEnabled?: boolean; godRaysEnabled?: boolean;
  onSelectGraphicsProfile?: (p: GraphicsProfile) => void; onSelectBloom?: (on: boolean) => void; onSelectGodRays?: (on: boolean) => void;
}

export const SetupPanel = memo(function SetupPanel(props: SetupPanelProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const mapName = MAPS[props.mapId]?.name ?? "";
  const weaponName = WEAPONS[props.weaponId]?.name ?? "";

  return (
    <div className="space-y-5 rounded-3xl border border-slate-200/80 bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950 p-5 text-white shadow-xl sm:p-6">
      {/* نوار شروع سریع مأموریت — بدون نیاز به اسکرول در بخش تنظیمات */}
      <div className="flex flex-col gap-3 rounded-2xl border border-amber-400/35 bg-slate-900/90 p-4 shadow-lg lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-rose-500 text-slate-950 shadow-lg shadow-amber-500/25">
            <Crosshair className="size-5 stroke-[2.5]" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-black sm:text-lg">شوتر سه‌بعدی شکار واژه</h3>
              <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/30 bg-cyan-500/15 px-2.5 py-0.5 text-[11px] font-extrabold text-cyan-300">
                <Sparkles className="size-3" />
                {props.tacticalXp} XP
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-300">
              {modeLabel(props.mode)} · نقشه: {mapName} · سلاح: {weaponName} · {props.survive ? "∞ بقا" : `${props.poolSize} سؤال`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* انتخاب شفاف سبک کنترل پیش از ورود */}
          <div className="inline-flex rounded-xl border border-white/15 bg-slate-950/90 p-1 text-[11px] font-extrabold">
            <button
              type="button"
              onClick={() => props.onSelectTap(false)}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 transition ${
                !props.tapMode ? "bg-amber-400 text-slate-950" : "text-slate-300 hover:text-white"
              }`}
            >
              <MousePointerClick className="size-3.5" />
              نشانه‌روی سه‌بعدی
            </button>
            <button
              type="button"
              onClick={() => props.onSelectTap(true)}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 transition ${
                props.tapMode ? "bg-cyan-400 text-slate-950" : "text-slate-300 hover:text-white"
              }`}
            >
              <Hand className="size-3.5" />
              کلیک ساده
            </button>
          </div>

          <button
            type="button"
            disabled={props.poolSize === 0}
            onClick={props.onStart}
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-400 to-rose-500 px-5 py-2.5 text-sm font-black text-slate-950 shadow-lg shadow-amber-500/30 transition hover:brightness-110 disabled:opacity-40"
          >
            <Crosshair className="size-4" />
            شروع مأموریت
          </button>
        </div>
      </div>

      {/* گام ۱ و ۲: درس و حالت مأموریت */}
      <SetupHeaderContracts
        lessons={props.lessons}
        lessonFilter={props.lessonFilter}
        mode={props.mode}
        dailyProgress={props.dailyProgress}
        tacticalXp={props.tacticalXp}
        bestScore={props.bestScore}
        showContracts={showAdvanced}
        hideHeroHeader
        onSelectLesson={props.onSelectLesson}
        onSelectMode={props.onSelectMode}
      />

      {/* گام ۳ تا ۵: نقشه، سلاح و دشواری (پوسته در بخش پیشرفته) */}
      <SetupLoadoutSection
        mapId={props.mapId}
        weaponId={props.weaponId}
        skinId={props.skinId}
        difficulty={props.difficulty}
        showSkins={showAdvanced}
        mapRecords={props.mapRecords}
        weaponRecords={props.weaponRecords}
        onSelectMap={props.onSelectMap}
        onSelectWeapon={props.onSelectWeapon}
        onSelectSkin={props.onSelectSkin}
        onSelectDifficulty={props.onSelectDifficulty}
      />

      {/* کشوی تنظیمات پیشرفته، قراردادهای روزانه و شخصی‌سازی */}
      <div className="space-y-3 border-t border-white/10 pt-3">
        <button
          type="button"
          onClick={() => setShowAdvanced((v) => !v)}
          aria-expanded={showAdvanced}
          className="flex w-full items-center justify-between rounded-2xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-extrabold text-slate-200 transition hover:bg-white/10"
        >
          <span className="inline-flex items-center gap-2">
            <Sliders className="size-4 text-sky-400" />
            تنظیمات پیشرفته، قراردادهای روزانه، پوستهٔ سلاح و کد چالش
          </span>
          {showAdvanced ? <ChevronUp className="size-4 text-slate-400" /> : <ChevronDown className="size-4 text-slate-400" />}
        </button>

        {showAdvanced && (
          <SetupControlsFooter
            lessonFilter={props.lessonFilter} mode={props.mode} mapId={props.mapId}
            sens={props.sens} fov={props.fov} quality={props.quality}
            musicEnabled={props.musicEnabled} gyroEnabled={props.gyroEnabled}
            tapMode={props.tapMode} survive={props.survive} challengeCode={props.challengeCode} poolSize={props.poolSize}
            onChangeSens={props.onChangeSens} onChangeFov={props.onChangeFov} onSelectQuality={props.onSelectQuality}
            onSelectMusic={props.onSelectMusic} onSelectGyro={props.onSelectGyro} onSelectTap={props.onSelectTap}
            onSelectSurvive={props.onSelectSurvive} onChangeChallengeCode={props.onChangeChallengeCode} onStart={props.onStart}
            graphicsProfile={props.graphicsProfile} bloomEnabled={props.bloomEnabled} godRaysEnabled={props.godRaysEnabled}
            onSelectGraphicsProfile={props.onSelectGraphicsProfile} onSelectBloom={props.onSelectBloom} onSelectGodRays={props.onSelectGodRays}
          />
        )}
      </div>
    </div>
  );
});
