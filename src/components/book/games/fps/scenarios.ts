/**
 * scenarios.ts — موتور ۵ سناریوی عملیاتی تاکتیکی (`Tactical Scenarios`) و منحنی ضرباهنگ دندانه‌اره‌ای (`Sawtooth Pacing`)
 * بر پایهٔ اسکیل‌های `level-design` (§2 Tension/Rest Sawtooth Curve) و `fps-shooter` (`Phase 1 FPS v10`).
 */

import { BASE_Z } from "./physics";
import { getMapLayout, isBoxWalkable } from "./layouts";
import type { MapId, ScenarioId, SceneBridge } from "./types";

export interface CaptureZoneAnchor {
  x: number;
  y: number;
  z: number;
  radius: number;
}

export interface ScenarioSpec {
  id: ScenarioId;
  titleFa: string;
  subtitleFa: string;
  badge: string;
  accentHex: string;
  intensity: number;
  pacingRole: "introduce" | "build" | "peak" | "release";
  initialTimerSec: number;
  scoreMult: number;
  speedMult: number;
}

export const SCENARIOS: Record<ScenarioId, ScenarioSpec> = {
  "beacon-capture": {
    id: "beacon-capture", titleFa: "تسخیر بیکن تاکتیکی",
    subtitleFa: "از درون حلقهٔ نوری شلیک کن تا امتیاز ۲ برابر و خشاب‌گذاری فوری بگیری!",
    badge: "📡 تسخیر زون", accentHex: "#22d3ee", intensity: 0.38, pacingRole: "introduce",
    initialTimerSec: 0, scoreMult: 2.0, speedMult: 1.0,
  },
  "reactor-defusal": {
    id: "reactor-defusal", titleFa: "خنثی‌سازی راکتور واژه",
    subtitleFa: "راکتور در حال فوق‌گرم شدن است! هر شلیک دقیق ۴.۵ ثانیه زمان می‌خرد.",
    badge: "🔥 مهار راکتور", accentHex: "#f97316", intensity: 0.68, pacingRole: "build",
    initialTimerSec: 18, scoreMult: 1.35, speedMult: 1.08,
  },
  "data-core-defense": {
    id: "data-core-defense", titleFa: "محافظت از هستهٔ داده",
    subtitleFa: "پهپادهای مهاجم هستهٔ مرکزی را هدف گرفته‌اند؛ با شلیک دقیق زره هسته را ترمیم کن!",
    badge: "🛡️ دفاع هسته", accentHex: "#38bdf8", intensity: 0.86, pacingRole: "peak",
    initialTimerSec: 0, scoreMult: 1.4, speedMult: 1.12,
  },
  "bounty-blitz": {
    id: "bounty-blitz", titleFa: "رگبار جایزه‌بگیر",
    subtitleFa: "موج پاداش سرعتی! اهداف طلایی بیشتر و سرعت بالاتر با ضریب امتیاز ۱.۵ برابر.",
    badge: "⚡ شکار طلایی", accentHex: "#facc15", intensity: 0.48, pacingRole: "release",
    initialTimerSec: 0, scoreMult: 1.5, speedMult: 1.25,
  },
  "blackout-ops": {
    id: "blackout-ops", titleFa: "عملیات شبانهٔ الکترومغناطیسی",
    subtitleFa: "طوفان سایبری دید را محدود کرده است؛ با چراغ‌قوهٔ سلاح و اسکوپ اهداف را شکار کن!",
    badge: "🌑 عملیات شبانه", accentHex: "#a855f7", intensity: 0.95, pacingRole: "peak",
    initialTimerSec: 0, scoreMult: 1.6, speedMult: 1.15,
  },
};

export const SCENARIO_LIST: ScenarioSpec[] = Object.values(SCENARIOS);

const SAWTOOTH_WAVE_ORDER: readonly ScenarioId[] = [
  "beacon-capture", "reactor-defusal", "data-core-defense", "bounty-blitz", "blackout-ops",
];

export function resolveWaveScenario(
  wave: number, mapId: MapId, preferred: ScenarioId | "auto" = "auto",
): ScenarioSpec {
  if (preferred !== "auto" && SCENARIOS[preferred]) return SCENARIOS[preferred];
  const mapOffset = mapId === "cyber" || mapId === "orbital" ? 1 : mapId === "citadel" || mapId === "nexus" ? 2 : 0;
  const idx = (Math.max(1, wave) - 1 + mapOffset) % SAWTOOTH_WAVE_ORDER.length;
  return SCENARIOS[SAWTOOTH_WAVE_ORDER[idx]!];
}

export function resolveCaptureZoneAnchor(mapId: MapId, wave: number): CaptureZoneAnchor {
  const layout = getMapLayout(mapId);
  const walkable = layout.boxes.filter((bx) => isBoxWalkable(bx) && bx.w >= 2.2 && bx.d >= 1.8 && bx.h <= 2.4);
  if (walkable.length > 0) {
    const chosen = walkable[(Math.max(1, wave) - 1) % walkable.length]!;
    return { x: chosen.x, y: chosen.h + 0.05, z: chosen.z, radius: 2.35 };
  }
  return { x: 0, y: 0.05, z: 3.2, radius: 2.4 };
}

export function isPlayerInCaptureZone(
  playerWorldX: number, playerJumpY: number, playerWorldZ: number,
  zone: CaptureZoneAnchor | null | undefined,
): boolean {
  if (!zone) return false;
  return Math.hypot(playerWorldX - zone.x, playerWorldZ - zone.z) <= zone.radius && Math.abs(playerJumpY - zone.y) <= 1.65;
}

export function stepBeaconCaptureProgress(
  progress: number, inZone: boolean, dt: number,
): { progress: number; overcharged: boolean } {
  const next = Math.max(0, Math.min(1, progress + (inZone ? dt * 0.38 : -dt * 0.12)));
  return { progress: next, overcharged: inZone || next >= 0.65 };
}

export function stepReactorDefusalTimer(
  timerSec: number, dt: number,
): { timerSec: number; critical: boolean; detonated: boolean } {
  const next = Math.max(0, timerSec - dt);
  return { timerSec: next, critical: next > 0 && next <= 5.0, detonated: next <= 0 };
}

export function stepDataCoreDefense(
  integrity: number, enemyActive: boolean, enemyHasLoS: boolean, dt: number,
): { integrity: number; breached: boolean } {
  const drain = enemyActive ? (enemyHasLoS ? 4.2 : 1.6) * dt : 0;
  const next = Math.max(0, Math.min(100, integrity - drain));
  return { integrity: next, breached: next <= 0 };
}

export function initWaveScenarioOnBridge(b: SceneBridge, wave: number, mapId: MapId): ScenarioSpec {
  const spec = resolveWaveScenario(wave, mapId, "auto");
  b.activeScenario = spec.id;
  b.scenarioProgress = spec.id === "beacon-capture" ? 0.25 : 0;
  b.scenarioTimer = spec.initialTimerSec;
  b.dataCoreIntegrity = 100;
  b.captureZonePos = spec.id === "beacon-capture" ? resolveCaptureZoneAnchor(mapId, wave) : null;
  b.inCaptureZone = false;
  return spec;
}

export function applyScenarioShotOutcome(
  b: Pick<
    SceneBridge,
    "activeScenario" | "scenarioProgress" | "scenarioTimer" | "dataCoreIntegrity" | "captureZonePos" | "pos" | "jumpY" | "laneK"
  > & { inCaptureZone?: boolean },
  isCorrect: boolean,
): {
  scoreMult: number; reloadSpeedMult: number; clutchDefusal: boolean; zoneControlled: boolean; bannerToast: string | null;
} {
  const scenarioId = b.activeScenario ?? "beacon-capture";
  const spec = SCENARIOS[scenarioId];
  const worldZ = BASE_Z + (1 - b.laneK) * 4.2 + b.pos.z;
  const inZone = isPlayerInCaptureZone(b.pos.x, b.jumpY, worldZ, b.captureZonePos);
  b.inCaptureZone = inZone;

  if (!isCorrect) {
    if (scenarioId === "reactor-defusal") b.scenarioTimer = Math.max(1.0, (b.scenarioTimer ?? 18) - 2.5);
    else if (scenarioId === "data-core-defense") b.dataCoreIntegrity = Math.max(10, (b.dataCoreIntegrity ?? 100) - 14);
    return { scoreMult: 1.0, reloadSpeedMult: 1.0, clutchDefusal: false, zoneControlled: false, bannerToast: null };
  }

  if (scenarioId === "beacon-capture") {
    b.scenarioProgress = Math.min(1, (b.scenarioProgress ?? 0) + (inZone ? 0.35 : 0.12));
    return {
      scoreMult: inZone ? spec.scoreMult : 1.15, reloadSpeedMult: inZone ? 0.52 : 0.88,
      clutchDefusal: false, zoneControlled: inZone,
      bannerToast: inZone ? "📡 شلیک از زون تسخیر! امتیاز ۲ برابر و خشاب‌گذاری سریع!" : null,
    };
  }
  if (scenarioId === "reactor-defusal") {
    const prevTimer = b.scenarioTimer ?? 18;
    const isClutch = prevTimer > 0 && prevTimer <= 5.5;
    b.scenarioTimer = Math.min(24, prevTimer + 4.5);
    return {
      scoreMult: isClutch ? 1.65 : spec.scoreMult, reloadSpeedMult: 0.85,
      clutchDefusal: isClutch, zoneControlled: false,
      bannerToast: isClutch ? "🔥 مهار لحظه‌آخری راکتور (+۴.۵ ثانیه و ضریب ۱.۶۵×)!" : null,
    };
  }
  if (scenarioId === "data-core-defense") {
    b.dataCoreIntegrity = Math.min(100, (b.dataCoreIntegrity ?? 100) + 12);
    return { scoreMult: spec.scoreMult, reloadSpeedMult: 0.9, clutchDefusal: false, zoneControlled: false, bannerToast: null };
  }
  return {
    scoreMult: spec.scoreMult, reloadSpeedMult: scenarioId === "bounty-blitz" ? 0.78 : 0.9,
    clutchDefusal: false, zoneControlled: false, bannerToast: null,
  };
}
