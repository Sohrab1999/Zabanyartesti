"use client";

/**
 * Viewmodel — اسلحهٔ اول‌شخص ۱۰ قطعه‌ای متصل به دوربین با متریال PBR فلز برس‌خورده و پلیمر،
 * میرایی خودکار شعلهٔ سر لوله (`stepMuzzleFlashDecay`)، چراغ‌قوهٔ تاکتیکی سر سلاح (`Tactical Weapon SpotLight`)
 * و پرتو سه‌بعدی گلوله (`Phase 3 FPS v10`).
 */

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { SceneBridge } from "../types";
import { WEAPONS } from "../weapons";
import { MOVE_SPEED } from "../constants";
import {
  _rigOffset, applyWeaponMaterialState, buildWeaponBrushedMetalBump,
  computeTacticalFlashlightState, computeWeaponRigOffset,
  stepBulletTracerMesh, stepMuzzleFlashDecay, stepWeaponReloadAnim,
} from "./viewmodel-logic";
import { WEAPON_SHARED_GEOMETRIES, WeaponMeshes } from "./viewmodel-meshes";
import {
  MUZZLE_HDR_BOOST, TRACER_HDR_BOOST, applyHdrColorTint,
  computeMuzzlePointLightIntensity, computeWeaponMotionOffsets, promoteMuzzleFlashMaterialsToHdr,
} from "./muzzle-flash-hdr";

export { _rigOffset, computeWeaponRigOffset, WEAPON_SHARED_GEOMETRIES };

export function WeaponRig({ bridge }: { bridge: React.RefObject<SceneBridge> }) {
  const { camera } = useThree();
  const rigRef = useRef<THREE.Group>(null);
  const flashRef = useRef<THREE.Mesh>(null);
  const flashRingRef = useRef<THREE.Mesh>(null);
  const muzzleLightRef = useRef<THREE.PointLight>(null);
  const tacticalSpotRef = useRef<THREE.SpotLight>(null);
  const spotTargetObj = useMemo(() => new THREE.Object3D(), []);
  const bodyMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const accMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const magMeshRef = useRef<THREE.Mesh>(null);
  const rifleRef = useRef<THREE.Group>(null);
  const smgRef = useRef<THREE.Group>(null);
  const shotgunRef = useRef<THREE.Group>(null);
  const sniperRef = useRef<THREE.Group>(null);
  const swayRef = useRef({ x: 0, y: 0, prevYaw: 0, prevPitch: 0 });
  const clockRef = useRef(0);

  useEffect(() => {
    spotTargetObj.position.set(0, -0.02, -22);
    if (tacticalSpotRef.current) tacticalSpotRef.current.target = spotTargetObj;
    promoteMuzzleFlashMaterialsToHdr(flashRef.current, flashRingRef.current);
  }, [spotTargetObj]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    clockRef.current += dt;
    const b = bridge.current;
    const rig = rigRef.current;
    if (!rig) return;
    const w = WEAPONS[b.weaponId] ?? WEAPONS.rifle;

    if (rifleRef.current) rifleRef.current.visible = b.weaponId === "rifle";
    if (smgRef.current) smgRef.current.visible = b.weaponId === "smg";
    if (shotgunRef.current) shotgunRef.current.visible = b.weaponId === "shotgun";
    if (sniperRef.current) sniperRef.current.visible = b.weaponId === "sniper";

    rig.position.copy(camera.position);
    rig.quaternion.copy(camera.quaternion);

    const pulse = 0.85 + Math.sin(clockRef.current * 7) * 0.15;
    applyWeaponMaterialState(bodyMatRef.current, accMatRef.current, b.comboCount, pulse, b.weaponId, b.skinId);

    const sw = swayRef.current;
    const dYaw = b.yaw - sw.prevYaw, dPitch = b.pitch - sw.prevPitch;
    sw.prevYaw = b.yaw; sw.prevPitch = b.pitch;
    sw.x = Math.max(-0.04, Math.min(0.04, sw.x + (-dYaw * 0.55 - sw.x) * Math.min(1, dt * 10)));
    sw.y = Math.max(-0.04, Math.min(0.04, sw.y + (-dPitch * 0.55 - sw.y) * Math.min(1, dt * 10)));

    const speed = Math.hypot(b.vel.x, b.vel.z);
    const motion = computeWeaponMotionOffsets(
      b.walkPhase, speed / MOVE_SPEED, b.scoping, b.slideTimer > 0, b.landKick, sw.x, sw.y,
    );

    const { reloadDipY, reloadRollX, reloadRollZ, magOffsetY } = stepWeaponReloadAnim(b, dt, w.reloadMs ?? 1100);
    if (magMeshRef.current) magMeshRef.current.position.y = magOffsetY;

    const kick = b.recoil;
    const scopeX = b.scoping ? 0.0 : 0.215, scopeY = b.scoping ? -0.155 : -0.215, scopeZ = b.scoping ? -0.35 : -0.41;
    rig.position.add(
      computeWeaponRigOffset(
        scopeX + motion.bobX, scopeY - kick * 0.02 + motion.bobY + motion.landDipY + reloadDipY, scopeZ + kick * 0.075, camera.quaternion,
      ),
    );
    rig.rotateX(kick * 0.14 + reloadRollX);
    const totalRollZ = reloadRollZ + motion.slideRollZ;
    if (totalRollZ !== 0) rig.rotateZ(totalRollZ);

    const m = stepMuzzleFlashDecay(b, dt);
    const flash = flashRef.current, ring = flashRingRef.current;
    if (flash && ring) {
      const showFlash = m > 0.04 && !b.scoping;
      flash.visible = showFlash; ring.visible = showFlash;
      flash.position.z = -(w.barrelLen + 0.14); ring.position.z = -(w.barrelLen + 0.11);
      const s = 0.45 + m * 0.55;
      flash.scale.set(s, s * 1.25, s); ring.scale.set(s, s, 1);
      ring.rotation.z = m * 12;
      applyHdrColorTint((flash.material as THREE.MeshBasicMaterial).color, w.muzzleColor, MUZZLE_HDR_BOOST);
      applyHdrColorTint((ring.material as THREE.MeshBasicMaterial).color, w.tracerColor, TRACER_HDR_BOOST);
    }
    if (muzzleLightRef.current) {
      muzzleLightRef.current.visible = m > 0.04;
      muzzleLightRef.current.intensity = computeMuzzlePointLightIntensity(m);
      muzzleLightRef.current.color.set(w.muzzleColor);
      muzzleLightRef.current.position.set(0, 0.04, -(w.barrelLen + 0.15));
    }
    if (tacticalSpotRef.current) {
      const fl = computeTacticalFlashlightState(b);
      tacticalSpotRef.current.visible = fl.enabled;
      tacticalSpotRef.current.intensity = fl.intensity;
      tacticalSpotRef.current.angle = fl.angle;
      tacticalSpotRef.current.distance = fl.distance;
      tacticalSpotRef.current.color.set(fl.color);
      tacticalSpotRef.current.position.set(0, -0.015, -(w.barrelLen + 0.08));
    }
  });

  const metalBump = useMemo(() => buildWeaponBrushedMetalBump(), []);
  const bodyMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#cbd5e1", bumpMap: metalBump, bumpScale: 0.005, metalness: 0.3, roughness: 0.38, envMapIntensity: 0.62 }),
    [metalBump],
  );
  const accMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#ea580c", bumpMap: metalBump, bumpScale: 0.005, metalness: 0.42, roughness: 0.3, envMapIntensity: 0.68 }),
    [metalBump],
  );
  const darkMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#27303f", bumpMap: metalBump, bumpScale: 0.006, metalness: 0.72, roughness: 0.32, envMapIntensity: 0.78 }),
    [metalBump],
  );
  const polyMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#1d2430", bumpMap: metalBump, bumpScale: 0.01, metalness: 0.2, roughness: 0.62, envMapIntensity: 0.48 }),
    [metalBump],
  );

  useEffect(() => {
    return () => { bodyMat.dispose(); accMat.dispose(); darkMat.dispose(); polyMat.dispose(); };
  }, [bodyMat, accMat, darkMat, polyMat]);

  return (
    <group ref={rigRef}>
      <primitive object={bodyMat} ref={bodyMatRef} attach="userData-bodyMat" />
      <primitive object={accMat} ref={accMatRef} attach="userData-accMat" />
      <primitive object={spotTargetObj} />
      <pointLight ref={muzzleLightRef} distance={3.5} decay={2} visible={false} />
      <spotLight ref={tacticalSpotRef} penumbra={0.65} decay={1.6} visible={false} />
      <WeaponMeshes
        rifleRef={rifleRef} smgRef={smgRef} shotgunRef={shotgunRef} sniperRef={sniperRef}
        magMeshRef={magMeshRef} flashRef={flashRef} flashRingRef={flashRingRef}
        bodyMat={bodyMat} accMat={accMat} darkMat={darkMat} polyMat={polyMat}
      />
    </group>
  );
}

export function BulletTracer({ bridge }: { bridge: React.RefObject<SceneBridge> }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.MeshBasicMaterial>(null);
  const upVec = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const startVec = useMemo(() => new THREE.Vector3(), []);
  const endVec = useMemo(() => new THREE.Vector3(), []);
  const dirVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const m = meshRef.current, mat = matRef.current;
    if (!m || !mat) return;
    stepBulletTracerMesh(bridge.current, m, mat, dt, upVec, startVec, endVec, dirVec);
    if (m.visible) mat.color.multiplyScalar(TRACER_HDR_BOOST);
  });

  return (
    <mesh ref={meshRef} geometry={WEAPON_SHARED_GEOMETRIES.tracerCyl} visible={false}>
      <meshBasicMaterial ref={matRef} color="#fde047" transparent opacity={0.92} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}
