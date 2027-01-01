"use client";

/**
 * ساختار SceneBridge، BurstApi و FeedbackState برای تعامل رندر سه بعدی و HUD
 */

import type * as THREE from "three";
import type { EnemyPhase } from "./enemy";
import type { PickupSpec } from "./pickups";
import type { BossKind, MapId, ScenarioId, TargetSpec, WeaponId, WeaponSkinId } from "./types";

export interface FeedbackState {
  kind: "hit" | "miss" | "timeout";
  word: string;
  answer: string;
  explain?: string;
  points: number;
  headshot?: boolean;
}

export interface BurstApi {
  fire: (pos: THREE.Vector3, strength?: number, colorHex?: number) => void;
}

export interface SceneBridge {
  yaw: number;
  pitch: number;
  recoil: number;
  muzzle: number;
  targets: TargetSpec[];
  golden: TargetSpec | null;
  wave: number;
  screenHints: Array<{
    id: string;
    x: number;
    y: number;
    side: "left" | "right" | "top" | "bottom" | null;
    isGolden?: boolean;
    wx?: number;
    wz?: number;
  }>;
  aimedId: string | null;
  locked: boolean;
  pos: { x: number; z: number };
  keys: { w: boolean; a: boolean; s: boolean; d: boolean; shift: boolean; c: boolean };
  vel: { x: number; z: number };
  jumpY: number;
  jumpVy: number;
  crouchAmt: number;
  landKick: number;
  slideTimer: number;
  slideDir: { x: number; z: number };
  dashTimer: number;
  dashCdUntil: number;
  dashDir: { x: number; z: number };
  coyoteTimer: number;
  jumpBufferTimer: number;
  airJumpsLeft: number;
  isGrounded: boolean;
  leanTarget: -1 | 0 | 1;
  leanAmt: number;
  teleportCdUntil: number;
  teleportFlash: number;
  walkPhase: number;
  mapId: MapId;
  weaponId: WeaponId;
  skinId: WeaponSkinId;
  tracer: { from: [number, number, number]; to: [number, number, number]; life: number; color: string } | null;
  laneK: number;
  joyVec: { x: number; y: number };
  scoping: boolean;
  chainStep: number;
  spellStep: number;
  quality: "high" | "low";
  targetSpeedMult: number;
  enemySpeedMult: number;
  enemyPhase: EnemyPhase;
  cageEta: number;
  cageHit: boolean;
  cageWhiff: boolean;
  enemyHasLoS: boolean;
  enemyPos: { x: number; z: number };
  cagePos: { x: number; z: number };
  reloadAnim: number;
  bossActive: boolean;
  bossKind: BossKind;
  bossShields: number;
  bossShieldHitRipple: number;
  comboCount: number;
  activePickup: PickupSpec | null;
  pickupTriggered: boolean;
  chronoUntil: number;
  aegisActive: boolean;
  bossShockwaveHit: boolean;
  bossShockwaveRadius: number;
  crateStates: Record<string, { hp: number; broken: boolean }>;
  crateHitFlash: Record<string, number>;
  jammerActive: boolean;
  jammerPos: { x: number; y: number; z: number };
  cryoUntil: number;
  cryoBarrelCooldowns: Record<string, number>;
  holoCoverActiveUntil: Record<string, number>;
  jumpMult: number;
  dashCooldownMs: number;
  dodgeSpeedMult: number;
  gamepadConnected: boolean;
  gyroEnabled: boolean;
  scopeHold?: boolean;
  scopeToggle?: boolean;
  scopeZoomIdx?: number;
  scopeStamina?: number;
  holdingBreath?: boolean;
  triggerHeld?: boolean;
  aimedDistanceMeters?: number | null;
  /** فاز ۱ نسل دهم (FPS v10): وضعیت سناریوی عملیاتی و هماهنگی سلاح-نقشه */
  activeScenario?: ScenarioId;
  scenarioProgress?: number;
  scenarioTimer?: number;
  dataCoreIntegrity?: number;
  captureZonePos?: { x: number; y: number; z: number; radius: number } | null;
  inCaptureZone?: boolean;
  weaponSynergyActive?: boolean;
  lastShotDistance?: number;
  lastTacticalMedal?: string | null;
  /** فاز ۱ ارتقای اسکیل‌های بازی‌سازی (FPS v11): بالستیک، افست لگد و بلوم */
  recoilOffsetPitch?: number;
  recoilOffsetYaw?: number;
  bloomAccum?: number;
  burstShotIndex?: number;
  lastBallisticShotAt?: number;
  lastFalloffMult?: number;
  /** فاز ۳ ارتقای اسکیل‌های بازی‌سازی (FPS v11): تعویض خشاب فعال (Active Reload) */
  reloadStartedAtMs?: number;
  reloadDurationMs?: number;
  activeReloadChecked?: boolean;
  overchargedMag?: boolean;
  /** فاز ۲ نقشه راه (FPS v13) + فاز ۰ نسل ۱۴ (v14): سطح بودجهٔ GPU، تراکم دکور و فلگ‌های Post-FX/AO بدون ری‌رندر React */
  perfBudgetTier?: 0 | 1 | 2 | 3;
  perfDecorDensity?: number;
  perfPostFxEnabled?: boolean;
  perfAoEnabled?: boolean;
  /** فاز ۴ نقشه راه (FPS v13): پایان شتاب افقی نوارهای سرعت (`Speed Boost Strips`) */
  speedBoostUntil?: number;
  /** کنترل جریان بازی: توقف موقت تایمر حین آماده‌باش قفل نشانه‌روی یا انتخاب کارت ارتقا */
  awaitingFlowHold?: boolean;
  /** فاز ۵ نسل ۱۵ (`FPS v15`): ضرایب زندهٔ اتمسفر موج و ترجیحات گرافیکی کاربر بدون ری‌رندر React */
  waveFogMult?: number;
  waveLanternMult?: number;
  waveGodRayMult?: number;
  userGraphicsProfile?: "auto" | "balanced" | "ultra";
  userBloomEnabled?: boolean;
  userGodRaysEnabled?: boolean;
}
