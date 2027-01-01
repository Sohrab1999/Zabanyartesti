"use client";

/**
 * Input — کنترل دوربین، حرکت اول‌شخص، شلیک، و درگاه صحنهٔ سه‌بعدی (`ArenaScene`)
 * + یکپارچه‌سازی `HitStopController` و `CombatVfx` (`Phase 3 FPS v10`).
 */

import { memo, useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { globalFeedbackBus } from "@/lib/game-feel/feedback-bus";
import { BurstApi, SceneBridge } from "../types";
import { WEAPONS } from "../weapons";
import { Target } from "./targets";
import { WeaponRig, BulletTracer } from "./viewmodel";
import { ImpactDecals } from "./impact-decals";
import { CombatVfx } from "./combat-vfx";
import {
  ArenaProps, DynamicAtmosphere, Ground, HitBurst,
  HorizonScenery, SkyDome, StudioEnvironment, resolveMapSpec,
} from "./world";
import { ProceduralPerimeterProps } from "./procedural-perimeter-props";
import { VolumetricGodRays } from "./volumetric-god-rays";
import { BiomeAtmosphereFx } from "./biome-atmosphere-fx";
import { AmbientWildlife } from "./ambient-wildlife";
import { HunterDrone, type EnemyApi } from "./drone";
import { Cage, type CageApi } from "./cage";
import { Boss } from "./boss";
import { stepPlayer } from "../physics";
import { playTeleportSound } from "../audio";
import {
  executeFireShot,
  type HitHandler,
  stepContinuousTriggerFire,
  updateAimedTarget,
} from "./input-fire";
import { type GamepadEdgeState, pollGamepadState } from "./input-gamepad";
import { bindShooterDomListeners, type DragState } from "./input-dom-handlers";

export type { HitHandler };

export function ResponsiveWatcher({ bridge }: { bridge: React.RefObject<SceneBridge> }) {
  const { size } = useThree();
  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    bridge.current.laneK = aspect < 0.75 ? 0.58 : aspect < 1.05 ? 0.76 : 1;
  }, [size.width, size.height, bridge]);
  return null;
}

export interface ShooterControlProps {
  bridge: React.RefObject<SceneBridge>;
  registry: React.RefObject<THREE.Mesh[]>;
  burstApi: React.RefObject<BurstApi | null>;
  tapMode: boolean;
  sens: number;
  fov: number;
  onHit: HitHandler;
  onEmptyShot: () => void;
  canShoot: () => boolean;
  fireRef: React.RefObject<(() => void) | null>;
  onReload?: () => void;
  onEmp?: () => void;
}

export function ShooterControl({
  bridge, registry, burstApi, tapMode, sens, fov,
  onHit, onEmptyShot, canShoot, fireRef, onReload, onEmp,
}: ShooterControlProps) {
  const { camera, gl } = useThree();
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const center = useMemo(() => new THREE.Vector2(0, 0), []);
  const dragRef = useRef<DragState>({ active: false, moved: false, x: 0, y: 0, startX: 0, startY: 0 });
  const lastTapKeyRef = useRef<{ code: string; time: number }>({ code: "", time: 0 });
  const gamepadEdgeRef = useRef<GamepadEdgeState>({
    rtWasDown: false, jumpWasDown: false, slideWasDown: false,
    dashWasDown: false, reloadWasDown: false, empWasDown: false,
  });
  const prevTeleportFlashRef = useRef(0);
  const onHitRef = useRef(onHit);
  const onEmptyRef = useRef(onEmptyShot);
  const canShootRef = useRef(canShoot);
  const onReloadRef = useRef(onReload);
  const onEmpRef = useRef(onEmp);
  const sensRef = useRef(sens);

  useEffect(() => {
    onHitRef.current = onHit;
    onEmptyRef.current = onEmptyShot;
    canShootRef.current = canShoot;
    onReloadRef.current = onReload;
    onEmpRef.current = onEmp;
    sensRef.current = sens;
  }, [onHit, onEmptyShot, canShoot, onReload, onEmp, sens]);

  useEffect(() => {
    const dom = gl.domElement;
    const fireAt = (ndcPoint: THREE.Vector2) =>
      executeFireShot(
        bridge.current, camera as THREE.PerspectiveCamera, raycaster, ndcPoint,
        registry.current, burstApi.current, onHitRef.current, onEmptyRef.current, canShootRef.current,
      );
    fireRef.current = () => fireAt(center);
    return bindShooterDomListeners({
      dom, bridge, tapMode, center, fireAt, dragRef, lastTapKeyRef, sensRef,
    });
  }, [gl, camera, raycaster, center, tapMode, bridge, registry, burstApi, fireRef]);

  useFrame((_, delta) => {
    const b = bridge.current;
    const w = WEAPONS[b.weaponId] ?? WEAPONS.rifle;
    const nowMs = typeof performance !== "undefined" ? performance.now() : 0;
    const rawDt = Math.min(delta, 0.05);
    const simDt = globalFeedbackBus.hitStop.scaleDelta(rawDt);

    pollGamepadState(
      b, gamepadEdgeRef.current, sens, rawDt,
      () => fireRef.current?.(), onReloadRef.current, onEmpRef.current,
    );
    stepPlayer(b, camera as THREE.PerspectiveCamera, fov, w.fovDelta, simDt, nowMs);
    stepContinuousTriggerFire(b, () => fireRef.current?.());

    if (b.teleportFlash > 0.9 && prevTeleportFlashRef.current <= 0.5) playTeleportSound();
    prevTeleportFlashRef.current = b.teleportFlash;
    updateAimedTarget(b, tapMode, raycaster, center, camera, registry.current);
  });

  return null;
}

export const ArenaScene = memo(function ArenaScene(
  props: Omit<ShooterControlProps, "registry" | "burstApi"> & {
    targetsKey?: string;
    enemyApiRef: React.RefObject<EnemyApi | null>;
    cageApiRef: React.RefObject<CageApi | null>;
    onCageLaunch: () => void;
  },
) {
  const { bridge, targetsKey, enemyApiRef, cageApiRef, onCageLaunch, ...controlProps } = props;
  const registry = useRef<THREE.Mesh[]>([]);
  const burstApi = useRef<BurstApi | null>(null);
  const spec = resolveMapSpec(bridge.current.mapId);
  const quality = bridge.current.quality;
  void targetsKey;

  return (
    <>
      <StudioEnvironment spec={spec} />
      <color attach="background" args={[spec.fogColor]} />
      <fog attach="fog" args={[spec.fogColor, spec.fogNear, spec.fogFar]} />
      <DynamicAtmosphere spec={spec} bridge={bridge} quality={quality} />
      <pointLight position={[0, 3.6, 2]} intensity={0.2} distance={18} decay={2} color={spec.accentColor} />
      <SkyDome spec={spec} />
      <Ground spec={spec} />
      <HorizonScenery spec={spec} quality={quality} />
      <VolumetricGodRays spec={spec} quality={quality} bridge={bridge} />
      <BiomeAtmosphereFx spec={spec} quality={quality} bridge={bridge} />
      <AmbientWildlife spec={spec} quality={quality} bridge={bridge} />
      <ProceduralPerimeterProps spec={spec} quality={quality} bridge={bridge} />
      <ArenaProps spec={spec} quality={quality} bridge={bridge} registry={registry} />
      <CombatVfx bridge={bridge} />
      <HitBurst apiRef={burstApi} quality={quality} />
      <HunterDrone bridge={bridge} apiRef={enemyApiRef} cageApi={cageApiRef} registry={registry} />
      <Cage bridge={bridge} registry={registry} burstApi={burstApi} apiRef={cageApiRef} onLaunch={onCageLaunch} />
      <Boss bridge={bridge} burstApi={burstApi} />
      {bridge.current.targets.map((t) => (
        <Target key={t.id} spec={t} bridge={bridge} registry={registry} />
      ))}
      {bridge.current.golden && (
        <Target key={bridge.current.golden.id} spec={bridge.current.golden} bridge={bridge} registry={registry} />
      )}
      <WeaponRig bridge={bridge} />
      <BulletTracer bridge={bridge} />
      <ImpactDecals bridge={bridge} />
      <ResponsiveWatcher bridge={bridge} />
      <ShooterControl bridge={bridge} registry={registry} burstApi={burstApi} {...controlProps} />
    </>
  );
});
