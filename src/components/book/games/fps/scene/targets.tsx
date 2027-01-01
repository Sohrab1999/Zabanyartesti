"use client";

/**
 * Target — کامپوننت سه‌بعدی پهپاد هدف مرکب (`Composite Target Drone` — `Phase 4 FPS v9`)
 * دارای شاسی زرهی پشت نمایشگر، دو ناسل پیشران کناری (`Thruster Nacelles`)، نازل یونی و چرخش خودکار به سمت بازیکن.
 */

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { globalFeedbackBus } from "@/lib/game-feel/feedback-bus";
import { SceneBridge, TargetSpec } from "../types";
import { BASE_Z, TARGET_R } from "../constants";
import { resolveTargetSpawnAnchor } from "../layouts";
import { resolveSectorAwareTargetAnchor } from "../sector-navigation";
import {
  clearLabelTextureCache, getLabelTextureStats, makeLabelCacheKey,
  makeLabelTexture, prewarmQuestionTextures, setLabelMaxAnisotropy,
} from "./target-label-texture";
import {
  ScreenHintEntry, computeTargetBillboardYaw, stepTargetKinematics,
  updateTargetLabelMat, updateTargetOuterMat,
} from "./target-frame-logic";
import {
  SHARED_BOT_BELT_GEO, SHARED_BOT_BODY_GEO, SHARED_BOT_EAR_GEO, SHARED_BOT_EYE_CYAN_MAT,
  SHARED_BOT_EYE_GEO, SHARED_BOT_LAVENDER_MAT, SHARED_BOT_LIMB_GEO, SHARED_BOT_PURPLE_MAT,
  SHARED_BOT_VISOR_GEO, SHARED_BOT_VISOR_MAT,
  SHARED_CHASSIS_MAT, SHARED_CORE_GEO, SHARED_CORE_MAT, SHARED_HIT_MAT,
  SHARED_HIT_SPHERE_GEO, SHARED_INNER_RING_GEO, SHARED_INNER_RING_MAT,
  SHARED_LABEL_PLANE_GEO, SHARED_NACELLE_BODY_GEO, SHARED_NACELLE_NOZZLE_GEO,
  SHARED_OUTER_RING_GEO, SHARED_STAND_BASE_GEO, SHARED_STAND_GEO,
  SHARED_STAND_MAT, SHARED_TARGET_BACKING_GEO, SHARED_THRUSTER_GLOW_MAT,
} from "./target-shared-pool";
import { SHARED_CONTACT_SHADOW_GEO, getContactShadowMaterial } from "./shadow-lod-logic";

export {
  clearLabelTextureCache, computeTargetBillboardYaw, getLabelTextureStats,
  makeLabelCacheKey, makeLabelTexture, prewarmQuestionTextures,
  SHARED_BOT_BODY_GEO, SHARED_BOT_EYE_CYAN_MAT, SHARED_BOT_PURPLE_MAT,
  SHARED_CHASSIS_MAT, SHARED_CORE_GEO, SHARED_CORE_MAT, SHARED_HIT_MAT,
  SHARED_HIT_SPHERE_GEO, SHARED_INNER_RING_GEO, SHARED_INNER_RING_MAT,
  SHARED_LABEL_PLANE_GEO, SHARED_NACELLE_BODY_GEO, SHARED_NACELLE_NOZZLE_GEO,
  SHARED_OUTER_RING_GEO, SHARED_STAND_BASE_GEO, SHARED_STAND_GEO,
  SHARED_STAND_MAT, SHARED_TARGET_BACKING_GEO, SHARED_THRUSTER_GLOW_MAT,
};

export function Target({
  spec, bridge, registry,
}: {
  spec: TargetSpec;
  bridge: React.RefObject<SceneBridge>;
  registry: React.RefObject<THREE.Mesh[]>;
}) {
  const { camera, gl } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const hitMeshRef = useRef<THREE.Mesh>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const outerMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const labelMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const lastKeyRef = useRef<string>("");
  const spawnRef = useRef(0);
  const dodgeXRef = useRef(0);
  const projVec = useMemo(() => new THREE.Vector3(), []);
  const contactShadowMat = useMemo(() => getContactShadowMaterial(), []);

  const initialAnchor = resolveTargetSpawnAnchor(
    bridge.current?.mapId ?? "range",
    spec.laneIndex,
    spec.isGolden,
  );

  const hintEntryRef = useRef<ScreenHintEntry>({
    id: spec.id, x: 0, y: 0, side: null, isGolden: spec.isGolden,
    wx: initialAnchor.x, wz: initialAnchor.z,
  });

  useEffect(() => {
    setLabelMaxAnisotropy(gl.capabilities.getMaxAnisotropy());
  }, [gl]);

  useEffect(() => {
    const m = hitMeshRef.current;
    const list = registry.current;
    if (!m) return;
    m.userData.id = spec.id;
    m.userData.hitRadius = TARGET_R * 1.25;
    list.push(m);
    spawnRef.current = 0;
    dodgeXRef.current = 0;
    hintEntryRef.current.id = spec.id;
    hintEntryRef.current.isGolden = spec.isGolden;
    return () => {
      const idx = list.indexOf(m);
      if (idx >= 0) list.splice(idx, 1);
    };
  }, [spec.id, spec.isGolden, registry]);

  const clockRef = useRef(spec.laneIndex * 1.4);

  useFrame((_, delta) => {
    const rawDt = Math.min(delta, 0.05);
    const dt = globalFeedbackBus.hitStop.scaleDelta(rawDt);
    const b = bridge.current;
    const g = groupRef.current;
    if (!g) return;

    const playerWorldZ = BASE_Z + (1 - b.laneK) * 4.2 + b.pos.z;
    const anchor = resolveSectorAwareTargetAnchor(b.mapId, spec.laneIndex, b.wave, b.pos.x, playerWorldZ, b.weaponId, spec.isGolden);
    const nowMs = typeof performance !== "undefined" ? performance.now() : 0;
    const isCryoFrozen = nowMs < b.cryoUntil;
    const timeSlowFactor = isCryoFrozen ? 0.05 : nowMs < b.chronoUntil ? 0.38 : 1.0;

    clockRef.current += dt * b.targetSpeedMult * timeSlowFactor;
    spawnRef.current = Math.min(1, spawnRef.current + dt * 4.5);

    const { nextDodgeX, isMirageCandidate } = stepTargetKinematics(
      {
        group: g, outerRing: outerRingRef.current, innerRing: innerRingRef.current,
        core: coreRef.current, projVec, hintEntry: hintEntryRef.current,
      },
      spec, b, camera, anchor.x, anchor.y, anchor.z,
      clockRef.current, spawnRef.current, dodgeXRef.current,
      dt, timeSlowFactor, isCryoFrozen,
    );
    dodgeXRef.current = nextDodgeX;

    const aimed = b.aimedId === spec.id;
    const seqIdx = spec.chainIdx !== undefined ? spec.chainIdx : spec.spellIdx;
    const seqStep = spec.chainIdx !== undefined ? b.chainStep : b.spellStep;
    const chainState: "done" | "next" | "wait" | undefined =
      seqIdx === undefined ? undefined : seqIdx < seqStep ? "done" : seqIdx === seqStep ? "next" : "wait";
    const isDone = chainState === "done";
    const isNext = chainState === "next";
    const isGolden = Boolean(spec.isGolden);

    updateTargetOuterMat(
      outerMatRef.current, isGolden, isDone, isNext, aimed,
      isMirageCandidate && b.scoping, isCryoFrozen,
    );
    updateTargetLabelMat(labelMatRef.current, aimed, isGolden, isDone, isNext);

    const badge = seqIdx !== undefined && chainState ? { num: seqIdx + 1, state: chainState } : undefined;
    const key = makeLabelCacheKey(spec.label, spec.subLabel, isGolden, badge);
    if (key !== lastKeyRef.current && labelMatRef.current) {
      lastKeyRef.current = key;
      labelMatRef.current.map = makeLabelTexture(spec.label, spec.subLabel, false, isGolden, badge);
      labelMatRef.current.needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef} position={[initialAnchor.x, initialAnchor.y, initialAnchor.z]}>
      <mesh ref={hitMeshRef} geometry={SHARED_HIT_SPHERE_GEO} material={SHARED_HIT_MAT} />
      <mesh ref={outerRingRef} position={[0, 0, -0.1]} geometry={SHARED_OUTER_RING_GEO}>
        <meshStandardMaterial
          ref={outerMatRef} color={spec.isGolden ? "#fde047" : "#38e8ff"}
          emissive={spec.isGolden ? "#f59e0b" : "#0ea5e9"} emissiveIntensity={spec.isGolden ? 1.05 : 0.35}
          metalness={0.72} roughness={0.22}
        />
      </mesh>
      <mesh ref={innerRingRef} position={[0, 0, -0.2]} geometry={SHARED_INNER_RING_GEO} material={SHARED_INNER_RING_MAT} />
      <mesh ref={coreRef} position={[0, 0, -0.46]} geometry={SHARED_CORE_GEO} material={SHARED_CORE_MAT} />

      {/* ربات کروی بنفش چشم‌فیروزه‌ای مرجع زیر تابلوی واژه (`Reference v12`) */}
      <group position={[0, -1.04, 0.08]}>
        <mesh scale={[1.05, 1.16, 0.96]} geometry={SHARED_BOT_BODY_GEO} material={SHARED_BOT_PURPLE_MAT} />
        <mesh position={[0, 0.03, 0.14]} scale={[0.98, 0.85, 0.78]} geometry={SHARED_BOT_VISOR_GEO} material={SHARED_BOT_VISOR_MAT} />
        <mesh position={[0, -0.12, 0]} rotation={[Math.PI / 2, 0, 0]} geometry={SHARED_BOT_BELT_GEO} material={SHARED_BOT_LAVENDER_MAT} />
        <mesh position={[-0.125, 0.05, 0.39]} geometry={SHARED_BOT_EYE_GEO} material={SHARED_BOT_EYE_CYAN_MAT} />
        <mesh position={[0.125, 0.05, 0.39]} geometry={SHARED_BOT_EYE_GEO} material={SHARED_BOT_EYE_CYAN_MAT} />
        <mesh position={[-0.4, 0.25, 0]} rotation={[0, 0, 0.58]} geometry={SHARED_BOT_EAR_GEO} material={SHARED_BOT_LAVENDER_MAT} />
        <mesh position={[0.4, 0.25, 0]} rotation={[0, 0, -0.58]} geometry={SHARED_BOT_EAR_GEO} material={SHARED_BOT_LAVENDER_MAT} />
        <mesh position={[-0.48, -0.02, 0.04]} rotation={[0, 0, 0.92]} geometry={SHARED_BOT_LIMB_GEO} material={SHARED_BOT_PURPLE_MAT} />
        <mesh position={[0.48, -0.02, 0.04]} rotation={[0, 0, -0.92]} geometry={SHARED_BOT_LIMB_GEO} material={SHARED_BOT_PURPLE_MAT} />
        <mesh position={[-0.17, -0.49, 0.02]} geometry={SHARED_BOT_LIMB_GEO} material={SHARED_BOT_VISOR_MAT} />
        <mesh position={[0.17, -0.49, 0.02]} geometry={SHARED_BOT_LIMB_GEO} material={SHARED_BOT_VISOR_MAT} />
      </group>

      {/* قاب زرهی پشت نمایشگر واژه + ناسل‌های پیشران + سایهٔ تماسی سبک (`Contact Blob Shadow`) */}
      <mesh position={[0, 0, 0.05]} geometry={SHARED_TARGET_BACKING_GEO} material={SHARED_CHASSIS_MAT} />
      <mesh position={[-1.28, 0, 0.04]} geometry={SHARED_NACELLE_BODY_GEO} material={SHARED_BOT_PURPLE_MAT} />
      <mesh position={[1.28, 0, 0.04]} geometry={SHARED_NACELLE_BODY_GEO} material={SHARED_BOT_PURPLE_MAT} />
      <mesh position={[-1.28, -0.35, 0.04]} rotation={[Math.PI, 0, 0]} geometry={SHARED_NACELLE_NOZZLE_GEO} material={SHARED_THRUSTER_GLOW_MAT} />
      <mesh position={[1.28, -0.35, 0.04]} rotation={[Math.PI, 0, 0]} geometry={SHARED_NACELLE_NOZZLE_GEO} material={SHARED_THRUSTER_GLOW_MAT} />
      <mesh position={[0, 0, 0.1]} geometry={SHARED_LABEL_PLANE_GEO}>
        <meshBasicMaterial ref={labelMatRef} transparent />
      </mesh>
      <mesh position={[0, -TARGET_R - 0.55, -0.05]} geometry={SHARED_STAND_GEO} material={SHARED_STAND_MAT} />
      <mesh position={[0, -TARGET_R - 1.08, -0.05]} geometry={SHARED_STAND_BASE_GEO} material={SHARED_CHASSIS_MAT} />
      <mesh position={[0, -TARGET_R - 1.12, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.35, 1.35, 1]} geometry={SHARED_CONTACT_SHADOW_GEO} material={contactShadowMat} />
    </group>
  );
}
