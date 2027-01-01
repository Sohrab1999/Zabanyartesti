import { memo } from "react";
import { Gem, Heart, Maximize2, Minimize2, Timer, Trophy } from "lucide-react";
import { faNum } from "../../shared";
import { MAPS } from "../maps";
import { WEAPONS } from "../weapons";
import { modeLabel } from "../helpers";
import { BOSS_META } from "../boss";
import { resolveSingleTransientBanner } from "../game-flow-state";
import type { EnemyPhase } from "../enemy";
import type { BossKind, MapId, Mode as ModeId, Phase, WeaponId } from "../types";
import type { FloatingDamagePopup } from "../hooks/fps-bridge-init";

export interface HudShellStatsProps {
  score: number;
  combo: number;
  hearts: number;
  maxHearts: number;
  phase: Phase;
  qLeft: number;
  mode: ModeId;
  mapId: MapId;
  weaponId: WeaponId;
  difficultyLabel: string;
  survive: boolean;
  wave: number;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

export const HudShellStats = memo(function HudShellStats({
  score, combo, hearts, maxHearts, phase, qLeft, mode, mapId, weaponId, difficultyLabel, survive, wave,
  isFullscreen = false, onToggleFullscreen,
}: HudShellStatsProps) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-xs">
      <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-2.5 py-1 font-extrabold text-amber-600 dark:text-amber-300">
        <Trophy className="size-3.5" />
        {faNum(score)}
      </span>
      {combo > 1 && (
        <span className="inline-flex items-center gap-1 rounded-lg bg-orange-500/15 px-2 py-1 font-black text-orange-600 dark:text-orange-300">
          🔥 {faNum(combo)}×
        </span>
      )}
      <span className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-2 py-1 font-extrabold text-rose-600 dark:text-rose-300">
        <Heart className="size-3.5 fill-current" />
        {faNum(hearts)}/{faNum(maxHearts)}
      </span>
      {phase === "play" && (
        <span className="inline-flex items-center gap-1 rounded-lg bg-sky-500/15 px-2 py-1 font-mono font-bold text-sky-600 dark:text-sky-300">
          <Timer className="size-3.5" />
          {faNum(Math.ceil(qLeft))}s
        </span>
      )}
      {phase === "play" && onToggleFullscreen && (
        <button
          type="button"
          onClick={onToggleFullscreen}
          aria-pressed={isFullscreen}
          className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-extrabold text-cyan-700 transition hover:bg-cyan-500/20 dark:text-cyan-300"
          title={isFullscreen ? "خروج از تمام‌صفحه" : "نمای تمام‌صفحه (Alt+Enter)"}
        >
          {isFullscreen ? <Minimize2 className="size-3" /> : <Maximize2 className="size-3" />}
          <span>{isFullscreen ? "خروج از تمام‌صفحه" : "تمام‌صفحه"}</span>
        </button>
      )}
      <span className="hidden rounded-lg bg-muted px-2.5 py-1 text-[11px] font-bold text-muted-foreground sm:inline">
        {modeLabel(mode)} · {MAPS[mapId]?.name ?? ""} · {WEAPONS[weaponId]?.name ?? ""} · {difficultyLabel}
        {survive ? " · ∞ بقا" : ""} · موج {faNum(wave)}
      </span>
    </div>
  );
});

export interface HudBossBarProps {
  bossShields: number;
  bossKind: BossKind;
  waveBanner: string | null;
  goldenToast: string | null;
}

export const HudBossBar = memo(function HudBossBar({
  bossShields, bossKind, waveBanner, goldenToast,
}: HudBossBarProps) {
  const banner = resolveSingleTransientBanner(waveBanner, goldenToast);
  return (
    <>
      {bossShields > 0 && (
        <div
          role="status"
          aria-live="polite"
          className="animate-pulse rounded-xl border border-purple-400/80 bg-purple-950/95 px-3 py-1.5 text-xs font-black text-purple-100 shadow-md"
        >
          👾 {BOSS_META[bossKind].nameFa} ·{" "}
          {Array.from({ length: 3 }, (_, i) => (i < bossShields ? "🛡️" : "💥")).join("")} ({bossShields} سپر باقی)
        </div>
      )}
      {banner && (
        <div
          className={`mx-auto mt-1 rounded-xl border px-3.5 py-1 text-center text-[11px] font-black shadow-lg ${
            banner.kind === "wave"
              ? "border-cyan-300/60 bg-cyan-950/95 text-cyan-200"
              : "border-amber-300/70 bg-amber-950/95 text-amber-200"
          }`}
        >
          {banner.text}
        </div>
      )}
    </>
  );
});

export interface HudScreenEffectsProps {
  teleportFlashHud: number;
  empFlash: boolean;
  chronoHud: boolean;
  aegisHud: boolean;
  cryoHud: boolean;
  enemyPhase: EnemyPhase;
  cageEtaHud: number;
  scoping: boolean;
  floatingPopups: FloatingDamagePopup[];
}

export const HudScreenEffects = memo(function HudScreenEffects({
  teleportFlashHud, empFlash, chronoHud, aegisHud, cryoHud, enemyPhase, cageEtaHud, scoping, floatingPopups,
}: HudScreenEffectsProps) {
  return (
    <>
      {(teleportFlashHud > 0.08 || empFlash) && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-cyan-400/25 transition-opacity duration-150"
          style={{ opacity: empFlash ? 0.55 : Math.min(0.6, teleportFlashHud * 0.5) }}
        />
      )}
      {(chronoHud || aegisHud || cryoHud) && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-10 border-4 ${
            cryoHud
              ? "border-sky-300/65 shadow-[inset_0_0_50px_rgba(56,189,248,0.3)]"
              : chronoHud
                ? "border-sky-400/50 shadow-[inset_0_0_45px_rgba(56,189,248,0.22)]"
                : "border-amber-400/45 shadow-[inset_0_0_35px_rgba(251,191,36,0.18)]"
          }`}
        />
      )}
      {(enemyPhase === "charge" || enemyPhase === "throw" || cageEtaHud > 0) && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-10 transition-opacity duration-200 ${
            cageEtaHud > 0
              ? "animate-pulse shadow-[inset_0_0_85px_rgba(239,68,68,0.48)]"
              : "shadow-[inset_0_0_65px_rgba(245,158,11,0.32)]"
          }`}
        />
      )}
      {scoping && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[radial-gradient(circle_at_center,transparent_36%,rgba(2,6,23,0.82)_80%)]">
          <div className="relative size-64 rounded-full border border-emerald-400/50 shadow-[0_0_50px_rgba(16,185,129,0.22)] sm:size-80">
            <div className="absolute inset-x-0 top-1/2 h-px bg-emerald-400/45" />
            <div className="absolute inset-y-0 left-1/2 w-px bg-emerald-400/45" />
            <span className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded bg-slate-950/90 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
              SCOPE 2.0×
            </span>
          </div>
        </div>
      )}
      <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
        {floatingPopups.map((pop, idx) => (
          <span
            key={pop.id}
            style={{ transform: `translate(${(idx - 1) * 32}px, -54px)` }}
            className={`inline-flex animate-bounce items-center gap-1 rounded-lg border px-2.5 py-0.5 font-mono text-sm font-black shadow-lg ${
              pop.isMiss
                ? "border-rose-400/70 bg-rose-950/95 text-rose-200"
                : pop.isHeadshot
                  ? "border-orange-300/90 bg-[#f26f1d]/95 text-white shadow-[0_0_16px_rgba(242,111,29,0.7)]"
                  : "border-cyan-300/80 bg-[#0e192d]/95 text-[#5ef7ff] shadow-[0_0_14px_rgba(46,242,255,0.5)]"
            }`}
          >
            {!pop.isMiss && <Gem className="size-3.5 text-amber-300" />}
            {pop.text}
          </span>
        ))}
      </div>
    </>
  );
});
