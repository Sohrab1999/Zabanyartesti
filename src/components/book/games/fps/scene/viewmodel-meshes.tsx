"use client";

/**
 * viewmodel-meshes.tsx — مدل‌های مرکب ۹ تا ۱۱ قطعه‌ای سه‌بعدی برای ۴ سلاح اول‌شخص (`Rifle`, `SMG`, `Shotgun`, `Sniper`)
 * مطابق استاندارد اسکیل `threejs` (§1 Composite 3–12 Part Procedural Models) و اصلاح کامل شعلهٔ سر لوله در راستای `-Z` (`Phase 2 FPS v9`).
 */

import * as THREE from "three";

export const WEAPON_SHARED_GEOMETRIES = {
  // १) اجزای اصلی بدنه و قنداق (Primary Silhouette)
  rifleBody: new THREE.BoxGeometry(0.068, 0.078, 0.34),
  lowerReceiver: new THREE.BoxGeometry(0.062, 0.052, 0.24),
  buttstock: new THREE.BoxGeometry(0.054, 0.088, 0.22),
  stockPad: new THREE.BoxGeometry(0.058, 0.105, 0.028),
  handguard: new THREE.BoxGeometry(0.058, 0.064, 0.26),
  // ۲) لوله‌ها، شعله‌پوش و ریل‌ها (Secondary Read)
  rifleBarrel: new THREE.CylinderGeometry(0.014, 0.017, 0.42, 14),
  muzzleBrake: new THREE.CylinderGeometry(0.02, 0.018, 0.065, 12),
  rifleRail: new THREE.BoxGeometry(0.038, 0.016, 0.28),
  rifleMag: new THREE.BoxGeometry(0.044, 0.15, 0.068),
  smgBody: new THREE.BoxGeometry(0.064, 0.076, 0.25),
  smgBarrel: new THREE.CylinderGeometry(0.015, 0.017, 0.22, 12),
  suppressor: new THREE.CylinderGeometry(0.024, 0.024, 0.15, 14),
  smgRail: new THREE.BoxGeometry(0.038, 0.015, 0.21),
  smgMag: new THREE.BoxGeometry(0.032, 0.17, 0.044),
  shotgunBody: new THREE.BoxGeometry(0.076, 0.082, 0.34),
  shotgunBarrel: new THREE.CylinderGeometry(0.018, 0.02, 0.46, 14),
  shotgunTube: new THREE.CylinderGeometry(0.016, 0.016, 0.38, 12),
  shotgunPump: new THREE.BoxGeometry(0.068, 0.048, 0.19),
  sniperBody: new THREE.BoxGeometry(0.066, 0.076, 0.42),
  sniperShroud: new THREE.BoxGeometry(0.056, 0.06, 0.32),
  sniperBarrel: new THREE.CylinderGeometry(0.013, 0.017, 0.58, 14),
  sniperScope: new THREE.CylinderGeometry(0.026, 0.022, 0.24, 16),
  scopeBell: new THREE.CylinderGeometry(0.031, 0.026, 0.055, 16),
  scopeMount: new THREE.BoxGeometry(0.032, 0.034, 0.028),
  sniperLens: new THREE.CylinderGeometry(0.024, 0.024, 0.008, 16),
  // ۳) جزئیات ظریف، اپتیک، قبضه و شعلهٔ محوری سر لوله (Accent Detail)
  holoHousing: new THREE.BoxGeometry(0.044, 0.042, 0.065),
  holoLens: new THREE.PlaneGeometry(0.032, 0.026),
  grip: new THREE.BoxGeometry(0.046, 0.115, 0.062),
  triggerGuard: new THREE.BoxGeometry(0.018, 0.012, 0.065),
  boltHandle: new THREE.CylinderGeometry(0.007, 0.007, 0.042, 8),
  flashCone: new THREE.ConeGeometry(0.024, 0.15, 8),
  flashRing: new THREE.RingGeometry(0.012, 0.046, 12),
  tracerCyl: new THREE.CylinderGeometry(0.008, 0.016, 1, 6),
  // ۴) کپسول انرژی فیروزه‌ای، درام کناری سرامیکی و دست چپ زرهی آبی (`Reference v12`)
  energyCell: new THREE.CylinderGeometry(0.017, 0.017, 0.135, 12),
  sideDrum: new THREE.CylinderGeometry(0.036, 0.036, 0.024, 16),
  armorShroud: new THREE.BoxGeometry(0.082, 0.042, 0.24),
  glovePalm: new THREE.BoxGeometry(0.064, 0.072, 0.088),
  gloveFinger: new THREE.CapsuleGeometry(0.014, 0.044, 6, 8),
  armForearm: new THREE.CylinderGeometry(0.038, 0.044, 0.22, 12),
  wristCuff: new THREE.CylinderGeometry(0.045, 0.043, 0.042, 14),
  cuffRing: new THREE.TorusGeometry(0.044, 0.007, 8, 16),
} as const;

const SHARED_CYAN_CELL_MAT = new THREE.MeshStandardMaterial({
  color: "#5ef7ff",
  emissive: "#2ef2ff",
  emissiveIntensity: 1.45,
  roughness: 0.16,
  metalness: 0.2,
});

const SHARED_GLOVE_BLUE_MAT = new THREE.MeshStandardMaterial({
  color: "#1e5cb3",
  roughness: 0.34,
  metalness: 0.42,
});

const SHARED_CUFF_WHITE_MAT = new THREE.MeshStandardMaterial({
  color: "#eef2f8",
  roughness: 0.28,
  metalness: 0.25,
});

const SHARED_CUFF_ORANGE_MAT = new THREE.MeshStandardMaterial({
  color: "#f26f1d",
  roughness: 0.32,
  metalness: 0.36,
});

export function WeaponMeshes({
  rifleRef, smgRef, shotgunRef, sniperRef,
  magMeshRef, flashRef, flashRingRef,
  bodyMat, accMat, darkMat, polyMat,
}: {
  rifleRef: React.RefObject<THREE.Group | null>;
  smgRef: React.RefObject<THREE.Group | null>;
  shotgunRef: React.RefObject<THREE.Group | null>;
  sniperRef: React.RefObject<THREE.Group | null>;
  magMeshRef: React.RefObject<THREE.Mesh | null>;
  flashRef: React.RefObject<THREE.Mesh | null>;
  flashRingRef: React.RefObject<THREE.Mesh | null>;
  bodyMat: THREE.MeshStandardMaterial;
  accMat: THREE.MeshStandardMaterial;
  darkMat: THREE.MeshStandardMaterial;
  polyMat?: THREE.MeshStandardMaterial;
}) {
  const gripMat = polyMat ?? darkMat;
  return (
    <>
      {/* ۱) بلستر تهاجمی سرامیکی با کپسول انرژی فیروزه‌ای و درام کناری */}
      <group ref={rifleRef}>
        <mesh position={[0, 0.012, -0.06]} geometry={WEAPON_SHARED_GEOMETRIES.rifleBody} material={bodyMat} />
        <mesh position={[0, 0.036, -0.1]} geometry={WEAPON_SHARED_GEOMETRIES.armorShroud} material={bodyMat} />
        <mesh position={[0, -0.032, -0.04]} geometry={WEAPON_SHARED_GEOMETRIES.lowerReceiver} material={gripMat} />
        <mesh position={[0, -0.008, 0.17]} geometry={WEAPON_SHARED_GEOMETRIES.buttstock} material={bodyMat} />
        <mesh position={[0, -0.01, 0.285]} geometry={WEAPON_SHARED_GEOMETRIES.stockPad} material={darkMat} />
        <mesh position={[0, 0.008, -0.31]} geometry={WEAPON_SHARED_GEOMETRIES.handguard} material={bodyMat} />
        <mesh position={[0, 0.018, -0.44]} rotation={[Math.PI / 2, 0, 0]} geometry={WEAPON_SHARED_GEOMETRIES.rifleBarrel} material={darkMat} />
        <mesh position={[0, 0.018, -0.66]} rotation={[Math.PI / 2, 0, 0]} geometry={WEAPON_SHARED_GEOMETRIES.muzzleBrake} material={accMat} />
        <mesh position={[0, 0.06, -0.14]} geometry={WEAPON_SHARED_GEOMETRIES.rifleRail} material={accMat} />
        {/* درام مدور کناری سفید + کپسول انرژی فیروزه‌ای درخشان */}
        <mesh position={[-0.044, -0.004, -0.05]} rotation={[0, 0, Math.PI / 2]} geometry={WEAPON_SHARED_GEOMETRIES.sideDrum} material={bodyMat} />
        <mesh position={[-0.038, -0.022, -0.25]} rotation={[Math.PI / 2, 0, 0]} geometry={WEAPON_SHARED_GEOMETRIES.energyCell} material={SHARED_CYAN_CELL_MAT} />
        <mesh position={[0.038, -0.022, -0.25]} rotation={[Math.PI / 2, 0, 0]} geometry={WEAPON_SHARED_GEOMETRIES.energyCell} material={SHARED_CYAN_CELL_MAT} />
        <mesh position={[0, 0.084, -0.06]} geometry={WEAPON_SHARED_GEOMETRIES.holoHousing} material={darkMat} />
        <mesh position={[0, 0.086, -0.06]} geometry={WEAPON_SHARED_GEOMETRIES.holoLens}>
          <meshBasicMaterial color="#2ef2ff" transparent opacity={0.48} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        <mesh ref={magMeshRef} position={[0, -0.11, -0.12]} rotation={[0.18, 0, 0]} geometry={WEAPON_SHARED_GEOMETRIES.rifleMag} material={accMat} />
      </group>

      {/* ۲) بلستر سبک SMG با کپسول انرژی فیروزه‌ای و نوارهای نارنجی */}
      <group ref={smgRef} visible={false}>
        <mesh position={[0, 0.012, -0.04]} geometry={WEAPON_SHARED_GEOMETRIES.smgBody} material={bodyMat} />
        <mesh position={[0, 0.034, -0.08]} geometry={WEAPON_SHARED_GEOMETRIES.armorShroud} material={bodyMat} />
        <mesh position={[0, -0.028, -0.03]} geometry={WEAPON_SHARED_GEOMETRIES.lowerReceiver} material={gripMat} />
        <mesh position={[0, -0.005, 0.14]} geometry={WEAPON_SHARED_GEOMETRIES.buttstock} material={bodyMat} />
        <mesh position={[0, 0.016, -0.24]} rotation={[Math.PI / 2, 0, 0]} geometry={WEAPON_SHARED_GEOMETRIES.smgBarrel} material={darkMat} />
        <mesh position={[0, 0.016, -0.38]} rotation={[Math.PI / 2, 0, 0]} geometry={WEAPON_SHARED_GEOMETRIES.suppressor} material={gripMat} />
        <mesh position={[0, 0.058, -0.08]} geometry={WEAPON_SHARED_GEOMETRIES.smgRail} material={accMat} />
        <mesh position={[-0.042, -0.002, -0.04]} rotation={[0, 0, Math.PI / 2]} geometry={WEAPON_SHARED_GEOMETRIES.sideDrum} material={bodyMat} />
        <mesh position={[-0.036, -0.02, -0.21]} rotation={[Math.PI / 2, 0, 0]} geometry={WEAPON_SHARED_GEOMETRIES.energyCell} material={SHARED_CYAN_CELL_MAT} />
        <mesh position={[0.036, -0.02, -0.21]} rotation={[Math.PI / 2, 0, 0]} geometry={WEAPON_SHARED_GEOMETRIES.energyCell} material={SHARED_CYAN_CELL_MAT} />
        <mesh position={[0, 0.08, -0.05]} geometry={WEAPON_SHARED_GEOMETRIES.holoHousing} material={darkMat} />
        <mesh position={[0, -0.125, -0.08]} rotation={[0.12, 0, 0]} geometry={WEAPON_SHARED_GEOMETRIES.smgMag} material={accMat} />
      </group>

      {/* ۳) شاتگان سنگین دولول و پمپی */}
      <group ref={shotgunRef} visible={false}>
        <mesh position={[0, 0.006, -0.04]} geometry={WEAPON_SHARED_GEOMETRIES.shotgunBody} material={bodyMat} />
        <mesh position={[0, -0.012, 0.18]} geometry={WEAPON_SHARED_GEOMETRIES.buttstock} material={gripMat} />
        <mesh position={[0, -0.014, 0.295]} geometry={WEAPON_SHARED_GEOMETRIES.stockPad} material={darkMat} />
        <mesh position={[-0.018, 0.026, -0.38]} rotation={[Math.PI / 2, 0, 0]} geometry={WEAPON_SHARED_GEOMETRIES.shotgunBarrel} material={darkMat} />
        <mesh position={[0.018, 0.026, -0.38]} rotation={[Math.PI / 2, 0, 0]} geometry={WEAPON_SHARED_GEOMETRIES.shotgunBarrel} material={darkMat} />
        <mesh position={[0, -0.004, -0.34]} rotation={[Math.PI / 2, 0, 0]} geometry={WEAPON_SHARED_GEOMETRIES.shotgunTube} material={bodyMat} />
        <mesh position={[0, -0.012, -0.31]} geometry={WEAPON_SHARED_GEOMETRIES.shotgunPump} material={accMat} />
        <mesh position={[0, 0.054, -0.12]} geometry={WEAPON_SHARED_GEOMETRIES.rifleRail} material={accMat} />
      </group>

      {/* ۴) تک‌تیرانداز دوربرد با اسکوپ دوپایه و گلنگدن */}
      <group ref={sniperRef} visible={false}>
        <mesh position={[0, 0.01, -0.08]} geometry={WEAPON_SHARED_GEOMETRIES.sniperBody} material={bodyMat} />
        <mesh position={[0, -0.03, -0.05]} geometry={WEAPON_SHARED_GEOMETRIES.lowerReceiver} material={gripMat} />
        <mesh position={[0, -0.008, 0.19]} geometry={WEAPON_SHARED_GEOMETRIES.buttstock} material={gripMat} />
        <mesh position={[0, -0.01, 0.305]} geometry={WEAPON_SHARED_GEOMETRIES.stockPad} material={darkMat} />
        <mesh position={[0, 0.008, -0.36]} geometry={WEAPON_SHARED_GEOMETRIES.sniperShroud} material={gripMat} />
        <mesh position={[0, 0.02, -0.56]} rotation={[Math.PI / 2, 0, 0]} geometry={WEAPON_SHARED_GEOMETRIES.sniperBarrel} material={darkMat} />
        <mesh position={[0, 0.02, -0.86]} rotation={[Math.PI / 2, 0, 0]} geometry={WEAPON_SHARED_GEOMETRIES.muzzleBrake} material={accMat} />
        <mesh position={[0, 0.054, -0.14]} geometry={WEAPON_SHARED_GEOMETRIES.rifleRail} material={darkMat} />
        <mesh position={[0, 0.074, -0.08]} geometry={WEAPON_SHARED_GEOMETRIES.scopeMount} material={darkMat} />
        <mesh position={[0, 0.074, -0.21]} geometry={WEAPON_SHARED_GEOMETRIES.scopeMount} material={darkMat} />
        <mesh position={[0, 0.098, -0.14]} rotation={[Math.PI / 2, 0, 0]} geometry={WEAPON_SHARED_GEOMETRIES.sniperScope} material={accMat} />
        <mesh position={[0, 0.098, -0.27]} rotation={[Math.PI / 2, 0, 0]} geometry={WEAPON_SHARED_GEOMETRIES.scopeBell} material={darkMat} />
        <mesh position={[0, 0.098, -0.298]} rotation={[Math.PI / 2, 0, 0]} geometry={WEAPON_SHARED_GEOMETRIES.sniperLens}>
          <meshBasicMaterial color="#2ef2ff" transparent opacity={0.68} />
        </mesh>
        <mesh position={[0.042, 0.018, -0.02]} rotation={[0, 0, Math.PI / 2]} geometry={WEAPON_SHARED_GEOMETRIES.boltHandle} material={darkMat} />
      </group>

      {/* دست چپ با دستکش زرهی آبی کبالتی و مچ‌بند سفید-نارنجی (`Reference v12`) */}
      <group position={[-0.082, -0.036, -0.18]} rotation={[0.16, 0.34, -0.22]}>
        <mesh position={[0, 0.008, 0]} geometry={WEAPON_SHARED_GEOMETRIES.glovePalm} material={SHARED_GLOVE_BLUE_MAT} />
        <mesh position={[0.032, 0.042, -0.014]} rotation={[0.35, 0, -0.45]} geometry={WEAPON_SHARED_GEOMETRIES.gloveFinger} material={SHARED_GLOVE_BLUE_MAT} />
        <mesh position={[0.034, -0.024, -0.02]} rotation={[0, 0, Math.PI / 2]} geometry={WEAPON_SHARED_GEOMETRIES.gloveFinger} material={SHARED_GLOVE_BLUE_MAT} />
        <mesh position={[0.034, -0.024, 0.012]} rotation={[0, 0, Math.PI / 2]} geometry={WEAPON_SHARED_GEOMETRIES.gloveFinger} material={SHARED_GLOVE_BLUE_MAT} />
        <mesh position={[-0.03, -0.022, 0.082]} rotation={[Math.PI / 2 + 0.14, 0, 0.25]} geometry={WEAPON_SHARED_GEOMETRIES.wristCuff} material={SHARED_CUFF_WHITE_MAT} />
        <mesh position={[-0.024, -0.018, 0.062]} rotation={[0.14, -0.25, 0]} geometry={WEAPON_SHARED_GEOMETRIES.cuffRing} material={SHARED_CUFF_ORANGE_MAT} />
        <mesh position={[-0.072, -0.056, 0.2]} rotation={[Math.PI / 2 + 0.18, 0, 0.32]} geometry={WEAPON_SHARED_GEOMETRIES.armForearm} material={SHARED_GLOVE_BLUE_MAT} />
      </group>

      {/* قبضهٔ ارگونومیک و محافظ ماشه مشترک */}
      <mesh position={[0, -0.088, 0.055]} rotation={[-0.28, 0, 0]} geometry={WEAPON_SHARED_GEOMETRIES.grip} material={gripMat} />
      <mesh position={[0, -0.062, 0.005]} geometry={WEAPON_SHARED_GEOMETRIES.triggerGuard} material={darkMat} />

      {/* شعلهٔ سر لولهٔ محوری در امتداد لوله (-Z) با AdditiveBlending و بدون انسداد مگسک (VIS-01) */}
      <mesh ref={flashRef} position={[0, 0.02, -0.72]} rotation={[-Math.PI / 2, 0, 0]} geometry={WEAPON_SHARED_GEOMETRIES.flashCone} visible={false}>
        <meshBasicMaterial color="#ff9d2e" transparent opacity={0.9} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      <mesh ref={flashRingRef} position={[0, 0.02, -0.68]} geometry={WEAPON_SHARED_GEOMETRIES.flashRing} visible={false}>
        <meshBasicMaterial color="#2ef2ff" transparent opacity={0.78} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </>
  );
}
