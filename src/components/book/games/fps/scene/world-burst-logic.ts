/**
 * World Burst Logic (`V6-OPT-1.3`) — منطق خالص و بدون تخصیص آرایه برای ذرات مکعبی متلاشی‌شونده (`HitBurst`).
 * - حذف `pool.slice(0, count)` در هر فریم و ارسال مستقیم `count` به `stepBurstInstances(im, pool, count, dt, dummy)`.
 * - برگرداندن بولین `anyAlive` برای متوقف کردن حلقهٔ `useFrame` از طریق `burstActiveRef` در حالت بیکاری.
 */

import * as THREE from "three";

export interface BurstParticle {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  rot: THREE.Vector3;
  angVel: THREE.Vector3;
  life: number;
  maxLife: number;
  color: THREE.Color;
}

export const DEFAULT_BURST_PALETTE = [
  "#ff7a18",
  "#2596ff",
  "#2ef2ff",
  "#f5c518",
  "#a855f7",
];

export function initBurstPool(maxCount: number): BurstParticle[] {
  return Array.from({ length: maxCount }, (_, i) => ({
    pos: new THREE.Vector3(0, -999, 0),
    vel: new THREE.Vector3(),
    rot: new THREE.Vector3(),
    angVel: new THREE.Vector3(),
    life: 0,
    maxLife: 0.55,
    color: new THREE.Color(
      DEFAULT_BURST_PALETTE[i % DEFAULT_BURST_PALETTE.length],
    ),
  }));
}

export function spawnBurstParticles(
  pool: BurstParticle[],
  count: number,
  active: number,
  origin: THREE.Vector3,
  strength: number,
  customColorHex?: number,
): void {
  const limit = Math.min(count, pool.length);
  for (let idx = 0; idx < limit; idx++) {
    const p = pool[idx]!;
    if (idx >= active) {
      p.life = 0;
      continue;
    }
    p.pos.copy(origin);
    const theta = (idx / active) * Math.PI * 2 + Math.random() * 0.4;
    const phi = Math.random() * Math.PI - Math.PI / 2;
    const speed = (3.4 + Math.random() * 4.8) * strength;
    p.vel.set(
      Math.cos(theta) * Math.cos(phi) * speed,
      Math.sin(phi) * speed + 2.4 * strength,
      Math.sin(theta) * Math.cos(phi) * speed,
    );
    p.rot.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    p.angVel.set(
      (Math.random() - 0.5) * 14,
      (Math.random() - 0.5) * 14,
      (Math.random() - 0.5) * 14,
    );
    p.maxLife = (0.48 + Math.random() * 0.28) * (0.65 + strength * 0.35);
    p.life = p.maxLife;
    if (customColorHex !== undefined) {
      p.color.setHex(customColorHex);
    } else {
      p.color.set(DEFAULT_BURST_PALETTE[idx % DEFAULT_BURST_PALETTE.length]!);
    }
  }
}

/**
 * تابع ماژول‌سطح برای فیزیک ذرات مکعبی متلاشی‌شونده با برخورد به زمین (V5-FPS-2.3 + V6-OPT-1.3).
 * بدون ساخت آرایهٔ موقت (`pool.slice`) تا سقف `count` پیمایش می‌کند و وضعیت زنده بودن ذرات (`anyAlive`) را برمی‌گرداند.
 */
export function stepBurstInstances(
  im: THREE.InstancedMesh,
  pool: BurstParticle[],
  count: number,
  dt: number,
  dummy: THREE.Object3D,
): boolean {
  let anyAlive = false;
  let dirtyColor = false;
  const limit = Math.min(count, pool.length);

  for (let i = 0; i < limit; i++) {
    const p = pool[i]!;
    if (p.life > 0) {
      p.life -= dt;
      if (p.life > 0) {
        anyAlive = true;
        p.vel.y -= 9.8 * dt;
        p.pos.addScaledVector(p.vel, dt);
        if (p.pos.y < 0.08 && p.vel.y < 0) {
          p.pos.y = 0.08;
          p.vel.y = -p.vel.y * 0.45;
          p.vel.x *= 0.78;
          p.vel.z *= 0.78;
        }
        p.rot.x += p.angVel.x * dt;
        p.rot.y += p.angVel.y * dt;
        p.rot.z += p.angVel.z * dt;
        const s = Math.max(0.001, (p.life / p.maxLife) * 1.15);
        dummy.position.copy(p.pos);
        dummy.rotation.set(p.rot.x, p.rot.y, p.rot.z);
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        im.setMatrixAt(i, dummy.matrix);
        im.setColorAt(i, p.color);
        dirtyColor = true;
        continue;
      }
    }
    dummy.position.set(0, -999, 0);
    dummy.scale.setScalar(0.0001);
    dummy.updateMatrix();
    im.setMatrixAt(i, dummy.matrix);
  }

  im.instanceMatrix.needsUpdate = true;
  if (dirtyColor && im.instanceColor) {
    im.instanceColor.needsUpdate = true;
  }
  return anyAlive;
}
