"use client";

/**
 * scenario-hud.tsx — نوار وضعیت تاکتیکی سناریوی فعال، تایمر راکتور، درصد تسخیر بیکن،
 * سلامت هستهٔ داده، نشان هماهنگی سلاح-نقشه (`Weapon-Map Synergy`) و مدال‌های شلیک (`Phase 4 FPS v10`).
 */

import { memo, useEffect, useState } from "react";
import { SCENARIOS } from "../scenarios";
import { getWeaponMapSynergyProfile } from "../weapon-map-synergy";
import type { MapId, ScenarioId, SceneBridge, TacticalMedalId, WeaponId } from "../types";

export interface ScenarioHudSnapshot {
  scenarioId: ScenarioId;
  badge: string;
  titleFa: string;
  subtitleFa: string;
  accentColor: string;
  metricLabelFa: string;
  progressPct: number;
  inCaptureZone: boolean;
  urgent: boolean;
  synergyActive: boolean;
  synergyBadgeFa: string;
  synergyDescFa: string;
  medalTitleFa: string | null;
  lastShotDistance: number;
}

const MEDAL_LABELS: Record<TacticalMedalId, string> = {
  longshot: "🎯 شلیک دوربرد (LONGSHOT!)",
  "close-breach": "💥 شلیک ضربتی نزدیک (POINT-BLANK!)",
  "zone-control": "📡 شلیک از زون تسخیر (ZONE CONTROL ×2!)",
  "clutch-defusal": "🔥 مهار لحظه‌آخری راکتور (CLUTCH DEFUSAL!)",
  "synergy-strike": "⚡ اصابت هماهنگ سلاح-نقشه (SYNERGY STRIKE!)",
};

/** استخراج خالص وضعیت لحظه‌ای سناریو، هماهنگی سلاح و مدال شلیک از `SceneBridge` (قابل تست در Node.js) */
export function buildScenarioHudSnapshot(
  b: Partial<SceneBridge>,
  mapId: MapId,
  weaponId: WeaponId,
): ScenarioHudSnapshot {
  const scenarioId: ScenarioId = b.activeScenario ?? "beacon-capture";
  const spec = SCENARIOS[scenarioId] ?? SCENARIOS["beacon-capture"];
  const synergy = getWeaponMapSynergyProfile(mapId, weaponId);
  const inCaptureZone = Boolean(b.inCaptureZone);

  let metricLabelFa = "آمادهٔ عملیات";
  let progressPct = 100;
  let urgent = false;

  if (scenarioId === "beacon-capture") {
    progressPct = Math.round(Math.max(0, Math.min(1, b.scenarioProgress ?? 0.25)) * 100);
    metricLabelFa = inCaptureZone ? `📡 داخل زون تسخیر (${progressPct}٪ · امتیاز ۲×)` : `📡 تسخیر بیکن: ${progressPct}٪`;
  } else if (scenarioId === "reactor-defusal") {
    const timer = Math.max(0, b.scenarioTimer ?? 18);
    progressPct = Math.round(Math.min(100, (timer / 18) * 100));
    urgent = timer <= 6.0;
    metricLabelFa = `🔥 پایداری راکتور: ${timer.toFixed(1)} ثانیه`;
  } else if (scenarioId === "data-core-defense") {
    const hp = Math.round(Math.max(0, Math.min(100, b.dataCoreIntegrity ?? 100)));
    progressPct = hp;
    urgent = hp <= 35;
    metricLabelFa = `🛡️ سلامت هستهٔ داده: ${hp}٪`;
  } else if (scenarioId === "bounty-blitz") {
    metricLabelFa = "⚡ رگبار جایزه‌بگیر · امتیاز ۱.۴۵×";
  } else {
    metricLabelFa = "🌑 عملیات شبانه · چراغ‌قوهٔ تاکتیکی فعال";
  }

  const rawMedal = b.lastTacticalMedal as TacticalMedalId | null | undefined;
  const medalTitleFa = rawMedal && MEDAL_LABELS[rawMedal] ? MEDAL_LABELS[rawMedal] : null;

  return {
    scenarioId,
    badge: spec.badge,
    titleFa: spec.titleFa,
    subtitleFa: spec.subtitleFa,
    accentColor: spec.accentHex,
    metricLabelFa,
    progressPct,
    inCaptureZone,
    urgent,
    synergyActive: synergy.active,
    synergyBadgeFa: synergy.badgeLabelFa,
    synergyDescFa: synergy.bonusDescFa,
    medalTitleFa,
    lastShotDistance: b.lastShotDistance ?? 0,
  };
}

export interface ScenarioHudProps {
  bridge: React.RefObject<SceneBridge>;
  mapId: MapId;
  weaponId: WeaponId;
  wave: number;
}

export const ScenarioHud = memo(function ScenarioHud({
  bridge,
  mapId,
  weaponId,
  wave,
}: ScenarioHudProps) {
  const [snap, setSnap] = useState<ScenarioHudSnapshot>(() =>
    buildScenarioHudSnapshot(bridge.current ?? {}, mapId, weaponId),
  );

  useEffect(() => {
    const update = () => {
      if (bridge.current) {
        setSnap(buildScenarioHudSnapshot(bridge.current, mapId, weaponId));
      }
    };
    update();
    const id = setInterval(update, 180);
    return () => clearInterval(id);
  }, [bridge, mapId, weaponId, wave]);

  return (
    <div className="hidden items-center gap-2 rounded-lg border border-slate-500/30 bg-[#0e192d]/86 px-2.5 py-1 text-white shadow-md md:inline-flex">
      <span
        className={`rounded px-1.5 py-0.5 text-[10px] font-black ${
          snap.urgent
            ? "animate-pulse bg-rose-600 text-white"
            : snap.inCaptureZone
              ? "bg-emerald-500 text-slate-950"
              : "border border-sky-400/35 bg-sky-500/20 text-sky-200"
        }`}
      >
        {snap.badge}
      </span>
      <span className="max-w-[170px] truncate text-[10px] font-bold text-slate-200">{snap.metricLabelFa}</span>
      {(snap.scenarioId === "beacon-capture" ||
        snap.scenarioId === "reactor-defusal" ||
        snap.scenarioId === "data-core-defense") && (
        <div className="h-1.5 w-14 overflow-hidden rounded-full bg-slate-800">
          <div
            className={`h-full rounded-full transition-all duration-200 ${
              snap.urgent ? "bg-rose-500" : snap.inCaptureZone ? "bg-emerald-400" : "bg-cyan-400"
            }`}
            style={{ width: `${snap.progressPct}%` }}
          />
        </div>
      )}
      {snap.synergyActive && (
        <span
          title={snap.synergyDescFa}
          className="rounded border border-amber-400/45 bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-black text-amber-200"
        >
          ⚡ {snap.synergyBadgeFa}
        </span>
      )}
      {snap.medalTitleFa && (
        <span className="rounded border border-emerald-400/45 bg-emerald-950/90 px-1.5 py-0.5 text-[9px] font-black text-emerald-200">
          {snap.medalTitleFa}
        </span>
      )}
    </div>
  );
});
