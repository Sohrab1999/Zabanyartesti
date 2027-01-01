"use client";

/**
 * hud-sector-nav.tsx — پنل ناوبری زون فعال، شمارندهٔ مهمات، قطب‌نمای زنده با نشانگر جهت زون
 * و رادار پویا با مقیاس هوشمند (`Zoom-aware Radar`) — استخراج‌شده از `hud-status-bar.tsx` (`FPS v13 Phase 4`).
 */

import { memo } from "react";
import { Compass, Crosshair } from "lucide-react";
import { HudRadar } from "../hud-radar";
import type { RadarHudState } from "../hud-sync-guards";
import type { EnemyPhase } from "../enemy";
import type { MapId } from "../types";
import { resolveActiveSector } from "../sector-navigation";
import { buildCompassTicks, computeSectorCompassMarker } from "./hud-reference-utils";

export interface HudSectorNavProps {
  mapId: MapId;
  wave: number;
  ammo?: number;
  magCap?: number;
  reloading?: boolean;
  scoping?: boolean;
  radarState: RadarHudState;
  enemyPhase: EnemyPhase;
}

export const HudSectorNav = memo(function HudSectorNav({
  mapId,
  wave,
  ammo,
  magCap,
  reloading = false,
  scoping = false,
  radarState,
  enemyPhase,
}: HudSectorNavProps) {
  const compassTicks = buildCompassTicks(radarState.yaw);
  const activeSector = resolveActiveSector(mapId, wave);
  const sectorMarker = computeSectorCompassMarker(
    radarState.yaw,
    radarState.px,
    radarState.pz,
    activeSector.centerX,
    activeSector.centerZ,
  );
  const reserveDisplay = magCap !== undefined ? magCap * 5 : 60;

  return (
    <div className="hidden items-start gap-2 sm:flex">
      <div className="flex flex-col items-end gap-1">
        {/* کادر بالا: نشان زون فعال (`CAR 1/5` / `ZONE 1/4`) + شمارندهٔ مهمات + نشان شش‌ضلعی */}
        <div className="flex items-center gap-2 rounded-lg border border-slate-500/35 bg-[#0e192d]/88 px-3 py-1 shadow-lg">
          <div className="flex items-center gap-1.5 border-e border-slate-600/45 pe-2">
            <Compass className="size-3.5 text-amber-400" />
            <span className="font-mono text-[11px] font-black tracking-wide text-amber-300" dir="ltr">
              {activeSector.codeLabel}
            </span>
            <span
              className={`font-mono text-[10px] font-black tabular-nums ${
                sectorMarker.aligned ? "text-emerald-300" : "text-sky-300"
              }`}
              dir="ltr"
            >
              {sectorMarker.arrow} {sectorMarker.distanceM}m
            </span>
          </div>

          {ammo !== undefined && magCap !== undefined && (
            <div className="flex items-baseline gap-1.5 font-mono tabular-nums" dir="ltr">
              <span className={`text-lg leading-none font-black ${reloading ? "animate-pulse text-amber-300" : "text-white"}`}>
                {ammo}
              </span>
              <span className="text-xs font-black text-[#f26f1d]">{reserveDisplay}</span>
            </div>
          )}

          <div
            className="flex size-8 items-center justify-center bg-[#f26f1d] text-slate-950 shadow-[0_0_12px_rgba(242,111,29,0.55)]"
            style={{ clipPath: "polygon(50% 0%, 95% 25%, 95% 75%, 50% 100%, 5% 75%, 5% 25%)" }}
            aria-hidden="true"
          >
            <Crosshair className="size-4 stroke-[2.6]" />
          </div>
        </div>

        {/* نوار قطب‌نمای افقی زنده متصل به yaw دوربین + نام زون فعال */}
        <div className="flex items-center gap-2 rounded-md border border-slate-500/25 bg-[#0e192d]/78 px-2.5 py-0.5 text-[10px] font-extrabold text-slate-200">
          <span className="max-w-[125px] truncate text-amber-200/95">{activeSector.nameFa}</span>
          <span className="text-slate-500">|</span>
          <div className="flex items-center gap-2 font-mono tracking-tight tabular-nums" dir="ltr" aria-label="قطب‌نما">
            {compassTicks.map((tick, idx) => (
              <span
                key={`${tick.label}-${idx}`}
                className={
                  tick.isCenter
                    ? "font-black text-[#ff8a3d]"
                    : tick.isCardinal
                      ? "font-black text-white"
                      : "text-slate-300/85"
                }
              >
                {tick.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      <HudRadar
        mapId={mapId}
        px={radarState.px}
        pz={radarState.pz}
        yaw={radarState.yaw}
        points={radarState.points}
        enemyPhase={enemyPhase}
        jammed={radarState.jammed}
        scoping={scoping}
        activeSector={{
          x: activeSector.centerX,
          z: activeSector.centerZ,
          codeLabel: activeSector.codeLabel,
        }}
      />
    </div>
  );
});
