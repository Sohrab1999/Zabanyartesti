"use client";

/**
 * fps-dynamic-hud-layer.tsx — لایهٔ مستقل HUD پرتغییر (`FPS v13 Phase 1`).
 * تمام مصرف‌کنندگان استیت ۱۵۰ms حرکت/نشانه‌روی (رادار، قطب‌نما، کراس‌هر، اسکوپ، فلش تله‌پورت و نشانگر خارج‌ازکادر)
 * در این زیرکامپوننت `React.memo` ایزوله شده‌اند تا هیچ ری‌رندری به `FpsGame` و `<Canvas>` نشت نکند.
 */

import { memo, useEffect, type MutableRefObject, type ReactNode } from "react";
import type { EnemyPhase } from "../enemy";
import type { PerkSynergyId } from "../perks";
import type { BossKind, FeedbackState, MapId, Phase, SceneBridge, WeaponId } from "../types";
import type { FloatingDamagePopup } from "../hooks/fps-bridge-init";
import { useFpsDynamicHud } from "../hooks/use-fps-dynamic-hud";
import { recordRenderIncrement, sharedFpsPerfTracker } from "../scene/perf-metrics";
import { HudCrosshair } from "../hud-crosshair";
import { HudScreenEffects } from "./hud-boss-bar";
import { HudScopeOverlay } from "./hud-scope-overlay";
import { HudStatusBar } from "./hud-status-bar";
import { HudFeedbackBanner } from "./hud-perk-draft";
import { DamageVignette } from "./damage-vignette";

export interface FpsDynamicHudLayerProps {
  phase: Phase;
  paused: boolean;
  bridge: MutableRefObject<SceneBridge>;
  tapMode: boolean;
  mapId: MapId;
  weaponId: WeaponId;
  survive: boolean;
  correctCount: number;
  isRedemption?: boolean;
  qIdx: number;
  poolLength: number;
  wave: number;
  ownedPerksCount: number;
  reloading: boolean;
  ammo: number;
  magCap: number;
  activeSynergies: PerkSynergyId[];
  aegisHud: boolean;
  chronoHud: boolean;
  cryoHud: boolean;
  gamepadHud: boolean;
  enemyPhase: EnemyPhase;
  inCover: boolean;
  cageEtaHud: number;
  bossShields: number;
  bossKindHud: BossKind;
  empCharges: number;
  empFlash: boolean;
  scoping: boolean;
  combo: number;
  hitMarker: "hit" | "miss" | "headshot" | null;
  floatingPopups: FloatingDamagePopup[];
  praise: string;
  feedback: FeedbackState | null;
  isFullscreen: boolean;
  onTriggerEmp: () => void;
  onToggleFullscreen: () => void;
  scenarioSlot?: ReactNode;
  topChildren: ReactNode;
  hearts?: number;
  maxHearts?: number;
}

export const FpsDynamicHudLayer = memo(function FpsDynamicHudLayer({
  phase, paused, bridge, tapMode, mapId, weaponId, survive, correctCount, isRedemption,
  qIdx, poolLength, wave, ownedPerksCount, reloading, ammo, magCap, activeSynergies,
  aegisHud, chronoHud, cryoHud, gamepadHud, enemyPhase, inCover, cageEtaHud,
  bossShields, bossKindHud, empCharges, empFlash, scoping, combo, hitMarker,
  floatingPopups, praise, feedback, isFullscreen, onTriggerEmp, onToggleFullscreen,
  scenarioSlot, topChildren, hearts = 3, maxHearts = 3,
}: FpsDynamicHudLayerProps) {
  const dyn = useFpsDynamicHud({ phase, paused, bridge });
  const recentDamageActive = Boolean(feedback && (feedback.kind === "miss" || feedback.kind === "timeout"));

  useEffect(() => {
    recordRenderIncrement(sharedFpsPerfTracker, "dynamicHud");
  });

  return (
    <>
      <DamageVignette
        hearts={hearts}
        maxHearts={maxHearts}
        recentDamageActive={recentDamageActive}
      />
      <HudScreenEffects
        teleportFlashHud={dyn.teleportFlashHud}
        empFlash={empFlash}
        chronoHud={chronoHud}
        aegisHud={aegisHud}
        cryoHud={cryoHud}
        enemyPhase={enemyPhase}
        cageEtaHud={cageEtaHud}
        scoping={scoping}
        floatingPopups={floatingPopups}
      />

      {!tapMode && (
        <>
          <HudScopeOverlay
            scoping={scoping}
            weaponId={weaponId}
            aimedId={dyn.aimedHud}
            bridge={bridge}
          />
          <HudCrosshair
            aimed={Boolean(dyn.aimedHud)}
            hitMarker={hitMarker}
            spreadRatio={dyn.spreadRatioHud}
            scoping={scoping}
            dashReadyRatio={dyn.dashReadyRatioHud}
            sliding={dyn.slidingHud}
            overchargedScope={scoping && combo >= 5}
          />
        </>
      )}

      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col justify-between p-2 sm:p-3">
        <HudStatusBar
          mapId={mapId}
          survive={survive}
          correctCount={correctCount}
          isRedemption={isRedemption}
          qIdx={qIdx}
          poolLength={poolLength}
          wave={wave}
          ownedPerksCount={ownedPerksCount}
          reloading={reloading}
          scoping={scoping}
          ammo={ammo}
          magCap={magCap}
          activeSynergies={activeSynergies}
          aegisHud={aegisHud}
          chronoHud={chronoHud}
          cryoHud={cryoHud}
          gamepadHud={gamepadHud}
          enemyPhase={enemyPhase}
          inCover={inCover}
          cageEtaHud={cageEtaHud}
          bossShields={bossShields}
          bossKindHud={bossKindHud}
          radarState={dyn.radarState}
          empCharges={empCharges}
          paused={paused}
          isFullscreen={isFullscreen}
          scenarioSlot={scenarioSlot}
          onTriggerEmp={onTriggerEmp}
          onToggleFullscreen={onToggleFullscreen}
        />
        {topChildren}
      </div>

      <HudFeedbackBanner praise={praise} feedback={feedback} offscreen={dyn.offscreen} />
    </>
  );
});
