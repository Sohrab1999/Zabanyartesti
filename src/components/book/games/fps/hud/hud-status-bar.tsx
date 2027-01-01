import { memo, type ReactNode } from "react";
import { Gamepad2, Maximize2, Minimize2, Zap } from "lucide-react";
import { PERK_SYNERGIES, type PerkSynergyId } from "../perks";
import type { RadarHudState } from "../hud-sync-guards";
import type { EnemyPhase } from "../enemy";
import type { BossKind, MapId } from "../types";
import { HudBossBar } from "./hud-boss-bar";
import { HudSectorNav } from "./hud-sector-nav";

export interface HudStatusBarProps {
  mapId?: MapId;
  survive: boolean;
  correctCount: number;
  isRedemption?: boolean;
  qIdx: number;
  poolLength: number;
  wave: number;
  ownedPerksCount: number;
  reloading?: boolean;
  scoping?: boolean;
  ammo?: number;
  magCap?: number;
  activeSynergies?: PerkSynergyId[];
  aegisHud: boolean;
  chronoHud: boolean;
  cryoHud: boolean;
  gamepadHud: boolean;
  enemyPhase: EnemyPhase;
  inCover: boolean;
  cageEtaHud: number;
  bossShields: number;
  bossKindHud: BossKind;
  radarState: RadarHudState;
  empCharges: number;
  paused: boolean;
  isFullscreen: boolean;
  scenarioSlot?: ReactNode;
  onTriggerEmp: () => void;
  onToggleFullscreen: () => void;
}

export const HudStatusBar = memo(function HudStatusBar({
  mapId = "range", survive, correctCount, isRedemption, qIdx, poolLength, wave, ownedPerksCount,
  reloading = false, scoping = false, ammo, magCap, activeSynergies = [],
  aegisHud, chronoHud, cryoHud, gamepadHud, enemyPhase, inCover, cageEtaHud,
  bossShields, bossKindHud, radarState, empCharges, paused, isFullscreen, scenarioSlot,
  onTriggerEmp, onToggleFullscreen,
}: HudStatusBarProps) {
  return (
    <div className="flex items-start justify-between gap-2">
      {/* خوشهٔ جمع‌وجور گوشهٔ راست/چپ بالا: موج + وضعیت‌های فعال + قرص فشردهٔ سناریو */}
      <div className="flex flex-col items-start gap-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="rounded-lg border border-slate-500/35 bg-[#0e192d]/88 px-2.5 py-1 shadow-md">
            <div className="flex items-center gap-1.5 text-[11px] font-black tracking-wide text-[#ff9248]">
              <span>موج {wave}</span>
              <span className="text-slate-500">·</span>
              <span className="text-white">
                {survive
                  ? `بقا · شکار ${correctCount + 1}`
                  : isRedemption
                    ? `بازپس‌گیری ${qIdx + 1}/${poolLength}`
                    : `سؤال ${qIdx + 1} از ${poolLength}`}
              </span>
            </div>
            {reloading && (
              <div className="mt-0.5 animate-pulse text-[10px] font-black text-amber-300">
                تعویض خشاب فعال (کلید R = اورشارژ)
              </div>
            )}
          </div>

          {ownedPerksCount > 0 && (
            <div className="hidden items-center gap-1 rounded-lg border border-emerald-400/35 bg-[#0e192d]/88 px-2 py-1 text-[10px] font-black text-emerald-300 shadow md:inline-flex">
              ✨ {ownedPerksCount} ارتقا
            </div>
          )}
          {activeSynergies.map((synId) => (
            <div
              key={synId}
              className="hidden items-center gap-1 rounded-lg border border-fuchsia-400/50 bg-fuchsia-950/90 px-2 py-1 text-[10px] font-black text-fuchsia-200 shadow md:inline-flex"
            >
              {PERK_SYNERGIES[synId]?.badge ?? synId}
            </div>
          ))}
          {aegisHud && (
            <div className="rounded-lg border border-amber-400/60 bg-amber-950/90 px-2 py-1 text-[10px] font-black text-amber-200 shadow">
              🛡️ سپر ایجیس
            </div>
          )}
          {chronoHud && (
            <div className="rounded-lg border border-sky-400/60 bg-sky-950/90 px-2 py-1 text-[10px] font-black text-sky-200 shadow">
              ⏳ اسلوموشن
            </div>
          )}
          {cryoHud && (
            <div className="rounded-lg border border-cyan-300/70 bg-cyan-950/95 px-2 py-1 text-[10px] font-black text-cyan-200 shadow">
              ❄️ کرایو
            </div>
          )}
          {gamepadHud && (
            <div className="inline-flex items-center gap-1 rounded-lg border border-indigo-400/50 bg-indigo-950/90 px-2 py-1 text-[10px] font-black text-indigo-200 shadow">
              <Gamepad2 className="size-3" />
              گیم‌پد
            </div>
          )}
          {enemyPhase !== "off" && (
            <div
              role="status"
              aria-live="polite"
              className={`rounded-lg border px-2 py-1 text-[10px] font-black shadow transition ${
                enemyPhase === "charge" || enemyPhase === "throw"
                  ? "border-amber-400/80 bg-amber-950/90 text-amber-200"
                  : "border-orange-400/40 bg-[#0e192d]/90 text-orange-200"
              }`}
            >
              {enemyPhase === "charge"
                ? "⚠️ ربات در حال قفل!"
                : enemyPhase === "throw"
                  ? "🚀 قفس رها شد!"
                  : "👾 ربات فعال"}
            </div>
          )}
          {inCover && (
            <div role="status" aria-live="polite" className="rounded-lg border border-sky-400/60 bg-sky-950/90 px-2 py-1 text-[10px] font-black text-sky-200 shadow">
              🛡️ در سنگر
            </div>
          )}
          {cageEtaHud > 0 && (
            <div role="alert" aria-live="assertive" className="rounded-lg border border-rose-400/80 bg-rose-950/95 px-2 py-1 font-mono text-[10px] font-black text-rose-200 shadow">
              🕸️ قفس · {cageEtaHud.toFixed(1)}s
            </div>
          )}
          <HudBossBar bossShields={bossShields} bossKind={bossKindHud} waveBanner={null} goldenToast={null} />
        </div>
        {scenarioSlot}
      </div>

      {/* ناوبری زون فعال + قطب‌نما + رادار پویا + دکمه‌های تاکتیکی */}
      <div className="flex items-start gap-1.5">
        <HudSectorNav
          mapId={mapId}
          wave={wave}
          ammo={ammo}
          magCap={magCap}
          reloading={reloading}
          scoping={scoping}
          radarState={radarState}
          enemyPhase={enemyPhase}
        />

        <button
          type="button"
          disabled={empCharges <= 0 || paused}
          onClick={onTriggerEmp}
          aria-label="پالس الکترومغناطیسی EMP 50/50 (کلید G)"
          title="حذف فوری ۲ گزینهٔ غلط (کلید G)"
          className="pointer-events-auto inline-flex items-center gap-1 rounded-lg border border-cyan-400/50 bg-[#0e192d]/90 px-2.5 py-1.5 text-xs font-black text-cyan-200 shadow-md transition hover:bg-cyan-500/25 disabled:opacity-40"
        >
          <Zap className="size-3.5 text-cyan-300" />
          <span>EMP ({empCharges})</span>
          <span className="hidden rounded bg-white/10 px-1 text-[10px] sm:inline">G</span>
        </button>
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onToggleFullscreen(); }}
          aria-pressed={isFullscreen}
          aria-label={isFullscreen ? "خروج از تمام‌صفحه" : "نمای تمام‌صفحه"}
          className="pointer-events-auto inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-[#0e192d]/90 px-2.5 py-1.5 text-xs font-extrabold text-white shadow-md transition hover:bg-slate-900"
          title={isFullscreen ? "خروج از تمام‌صفحه (Esc)" : "نمای تمام‌صفحه برای تمرکز کامل (Alt+Enter)"}
        >
          {isFullscreen ? <Minimize2 className="size-3.5" /> : <Maximize2 className="size-3.5" />}
          <span className="hidden sm:inline">{isFullscreen ? "خروج" : "تمام‌صفحه"}</span>
        </button>
      </div>
    </div>
  );
});
