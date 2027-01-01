import { useMemo, useRef, type MutableRefObject } from "react";
import { DEFAULT_DASH_COOLDOWN_MS, Q_TIME_SHOOT, type Difficulty } from "../constants";
import { WEAPONS } from "../weapons";
import type { BossState } from "../boss";
import type { EnemyApi } from "../scene/drone";
import type { CageApi } from "../scene/cage";
import type { FpsQuestion, Mode, SceneBridge, WeaponSkinId } from "../types";

export type ModeId = Mode;
export type SkinId = WeaponSkinId;
export type QualityLevel = "high" | "low";
export type DifficultyId = Difficulty;

export interface FloatingDamagePopup {
  id: number;
  text: string;
  isHeadshot: boolean;
  isMiss: boolean;
}

export interface DoneStats {
  headshots: number;
  cagesShot: number;
  jammersShot: number;
  redemptionCleared: number;
  airborneHits: number;
}

export interface WrongWordEntry {
  prompt: string;
  correct: string;
  picked: string;
}

export function useFpsMutableRefs(initialHearts: number) {
  const bossStateRef = useRef<BossState>({ shields: 0 });
  const lastShotAtRef = useRef(0);
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const goldenTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const goldenHideRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reloadTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fireRef = useRef<(() => void) | null>(null);
  const enemyApiRef = useRef<EnemyApi | null>(null);
  const cageApiRef = useRef<CageApi | null>(null);
  const cagesLaunchedRef = useRef(0);
  const cagesShotRef = useRef(0);
  const jammersShotRef = useRef(0);
  const headshotsCountRef = useRef(0);
  const sniperCorrectRef = useRef(0);
  const airborneHitsRef = useRef(0);
  const bossDefeatedRef = useRef(false);
  const redemptionFixedCountRef = useRef(0);
  const popupIdCounterRef = useRef(1);
  const missedQueueRef = useRef<FpsQuestion[]>([]);
  const redemptionEnteredRef = useRef(false);
  const ammoRef = useRef<number>(WEAPONS.rifle.magSize);
  const reloadingRef = useRef(false);
  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const bestComboRef = useRef(0);
  const heartsRef = useRef<number>(initialHearts);
  const correctRef = useRef(0);
  const shotsRef = useRef(0);
  const qLeftRef = useRef<number>(Q_TIME_SHOOT);

  return useMemo(
    () => ({
      bossStateRef, lastShotAtRef, advanceTimerRef, goldenTimerRef, goldenHideRef,
      reloadTimerRef, fireRef, enemyApiRef, cageApiRef,
      cagesLaunchedRef, cagesShotRef, jammersShotRef, headshotsCountRef,
      sniperCorrectRef, airborneHitsRef, bossDefeatedRef, redemptionFixedCountRef,
      popupIdCounterRef, missedQueueRef, redemptionEnteredRef, ammoRef,
      reloadingRef, scoreRef, comboRef, bestComboRef, heartsRef, correctRef,
      shotsRef, qLeftRef,
    }),
    [],
  );
}

export type FpsMutableRefs = ReturnType<typeof useFpsMutableRefs>;
export type BridgeRef = MutableRefObject<SceneBridge>;

export function resetMutableRefsForPlay(refs: FpsMutableRefs, hearts: number, magSize: number): void {
  refs.scoreRef.current = 0;
  refs.comboRef.current = 0;
  refs.bestComboRef.current = 0;
  refs.heartsRef.current = hearts;
  refs.correctRef.current = 0;
  refs.shotsRef.current = 0;
  refs.cagesLaunchedRef.current = 0;
  refs.cagesShotRef.current = 0;
  refs.jammersShotRef.current = 0;
  refs.headshotsCountRef.current = 0;
  refs.sniperCorrectRef.current = 0;
  refs.airborneHitsRef.current = 0;
  refs.bossDefeatedRef.current = false;
  refs.redemptionFixedCountRef.current = 0;
  refs.missedQueueRef.current = [];
  refs.redemptionEnteredRef.current = false;
  refs.ammoRef.current = magSize;
  refs.reloadingRef.current = false;
  if (refs.reloadTimerRef.current) clearTimeout(refs.reloadTimerRef.current);
  refs.reloadTimerRef.current = null;
}

export function createInitialSceneBridge(): SceneBridge {
  return {
    yaw: 0, pitch: 0, recoil: 0, muzzle: 0, targets: [], golden: null, wave: 1,
    screenHints: [], aimedId: null, locked: false, pos: { x: 0, z: 0 },
    keys: { w: false, a: false, s: false, d: false, shift: false, c: false },
    vel: { x: 0, z: 0 }, jumpY: 0, jumpVy: 0, crouchAmt: 0, landKick: 0,
    slideTimer: 0, slideDir: { x: 0, z: 0 }, dashTimer: 0, dashCdUntil: 0,
    dashDir: { x: 1, z: 0 }, coyoteTimer: 0, jumpBufferTimer: 0, airJumpsLeft: 1,
    isGrounded: true, leanTarget: 0, leanAmt: 0, teleportCdUntil: 0,
    teleportFlash: 0, walkPhase: 0, mapId: "range", weaponId: "rifle",
    skinId: "standard", tracer: null, laneK: 1, joyVec: { x: 0, y: 0 },
    scoping: false, chainStep: 0, spellStep: 0, quality: "high",
    targetSpeedMult: 1, enemySpeedMult: 1, enemyPhase: "off", cageEta: 0,
    cageHit: false, cageWhiff: false, enemyHasLoS: true,
    enemyPos: { x: 0, z: -2.2 }, cagePos: { x: 0, z: 0 }, reloadAnim: 0,
    bossActive: false, bossKind: "sentinel", bossShields: 0,
    bossShieldHitRipple: 0, comboCount: 0, activePickup: null,
    pickupTriggered: false, chronoUntil: 0, aegisActive: false,
    bossShockwaveHit: false, bossShockwaveRadius: 0, crateStates: {},
    crateHitFlash: {}, jammerActive: false, jammerPos: { x: 0, y: 3.25, z: -0.6 },
    cryoUntil: 0, cryoBarrelCooldowns: {}, holoCoverActiveUntil: {},
    jumpMult: 1, dashCooldownMs: DEFAULT_DASH_COOLDOWN_MS, dodgeSpeedMult: 1, speedBoostUntil: 0,
    gamepadConnected: false, gyroEnabled: false,
    scopeHold: false, scopeToggle: false, scopeZoomIdx: 1,
    scopeStamina: 1, holdingBreath: false, triggerHeld: false,
    aimedDistanceMeters: null,
    activeScenario: "beacon-capture", scenarioProgress: 0.25, scenarioTimer: 0,
    dataCoreIntegrity: 100, captureZonePos: null, inCaptureZone: false,
    weaponSynergyActive: false, lastShotDistance: 0, lastTacticalMedal: null,
  };
}

export function resetSceneBridgeForPlay(b: SceneBridge): void {
  Object.assign(b, {
    yaw: 0, pitch: 0, pos: { x: 0, z: 0 }, vel: { x: 0, z: 0 },
    jumpY: 0, jumpVy: 0, crouchAmt: 0, landKick: 0, slideTimer: 0,
    dashTimer: 0, dashCdUntil: 0, coyoteTimer: 0, jumpBufferTimer: 0,
    airJumpsLeft: 1, isGrounded: true, leanTarget: 0, leanAmt: 0,
    teleportCdUntil: 0, teleportFlash: 0, walkPhase: 0, wave: 1,
    golden: null, screenHints: [], joyVec: { x: 0, y: 0 },
    scoping: false, scopeHold: false, scopeToggle: false,
    scopeStamina: 1, holdingBreath: false, triggerHeld: false,
    aimedDistanceMeters: null,
    activeScenario: "beacon-capture", scenarioProgress: 0.25, scenarioTimer: 0,
    dataCoreIntegrity: 100, captureZonePos: null, inCaptureZone: false,
    weaponSynergyActive: false, lastShotDistance: 0, lastTacticalMedal: null,
    chainStep: 0, spellStep: 0, enemyPhase: "off" as const,
    cageEta: 0, cageHit: false, cageWhiff: false, enemyHasLoS: true,
    reloadAnim: 0, comboCount: 0, activePickup: null, pickupTriggered: false,
    chronoUntil: 0, aegisActive: false, bossShockwaveHit: false,
    bossShockwaveRadius: 0, crateStates: {}, crateHitFlash: {},
    jammerActive: false, cryoUntil: 0, cryoBarrelCooldowns: {},
    holoCoverActiveUntil: {}, jumpMult: 1, dashCooldownMs: DEFAULT_DASH_COOLDOWN_MS,
    dodgeSpeedMult: 1, speedBoostUntil: 0,
    keys: { w: false, a: false, s: false, d: false, shift: false, c: false },
  });
}

export function advanceBridgeTargetStep(
  b: SceneBridge,
  nextStep: number,
  kind: "chain" | "spell",
): void {
  if (kind === "chain") {
    b.chainStep = nextStep;
    b.targets = b.targets.map((t) => ({ ...t, isCorrect: t.chainIdx === nextStep }));
  } else {
    b.spellStep = nextStep;
    b.targets = b.targets.map((t) => ({ ...t, isCorrect: t.spellIdx === nextStep }));
  }
}
