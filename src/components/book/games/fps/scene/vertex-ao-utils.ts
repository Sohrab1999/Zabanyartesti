/**
 * vertex-ao-utils.ts — محاسبهٔ `Baked Vertex AO` فوق‌سریع و بدون هزینهٔ GPU در تمام Tierها
 * (شامل `low` و `Software WebGL`) برای تیرگی ظریف پای صخره‌ها، دره‌ها و گوشه‌های پایهٔ سازه‌ها (`FPS v14 Phase 3 · Item 5`).
 */

import * as THREE from "three";

function ensureColorAttribute(geo: THREE.BufferGeometry): THREE.BufferAttribute {
  const existing = geo.getAttribute("color") as THREE.BufferAttribute | undefined;
  if (existing) return existing;
  const count = geo.getAttribute("position").count;
  const arr = new Float32Array(count * 3);
  arr.fill(1);
  const attr = new THREE.BufferAttribute(arr, 3);
  geo.setAttribute("color", attr);
  return attr;
}

/**
 * پخت تیرگی تماسی (Contact Ambient Occlusion) روی پای صخره‌ها و کوهپایه‌ها بر اساس ارتفاع محلی و جهت نرمال.
 * کاملاً Idempotent است (با `geo.userData.v14AoBaked`) تا روی هندسه‌های کش‌شده دوبار تیره نشود.
 */
export function bakeGroundContactVertexAo(
  geo: THREE.BufferGeometry,
  minAo = 0.58,
  aoSpan = 1.65,
): THREE.BufferGeometry {
  if (geo.userData.v14AoBaked) return geo;

  const pos = geo.getAttribute("position") as THREE.BufferAttribute | undefined;
  if (!pos) return geo;
  if (!geo.getAttribute("normal")) geo.computeVertexNormals();
  const norm = geo.getAttribute("normal") as THREE.BufferAttribute;
  const color = ensureColorAttribute(geo);

  let minY = Infinity;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    if (y < minY) minY = y;
  }

  const safeSpan = Math.max(0.25, aoSpan);
  for (let i = 0; i < pos.count; i++) {
    const h = Math.max(0, (pos.getY(i) - minY) / safeSpan);
    const heightAo = minAo + (1 - minAo) * Math.min(1, Math.pow(h, 0.72));
    const ny = norm.getY(i);
    // سطوح رو به پایین و آویزان اندکی تیره‌تر می‌شوند
    const undersideAo = ny < 0 ? 0.8 + 0.2 * Math.max(0, 1 + ny) : 1.0;
    const ao = Math.max(minAo * 0.85, Math.min(1, heightAo * undersideAo));

    color.setXYZ(i, color.getX(i) * ao, color.getY(i) * ao, color.getZ(i) * ao);
  }

  color.needsUpdate = true;
  geo.userData.v14AoBaked = true;
  return geo;
}

/**
 * پخت تیرگی شکاف و دره (Crevice & Valley AO) روی هندسهٔ رشته‌کوه ۳۶۰ درجه بدون تغییر رنگ‌بندی بایوم.
 * Idempotent با `geo.userData.v14AoBaked`.
 */
export function bakeMountainCreviceVertexAo(
  geo: THREE.BufferGeometry,
  minAo = 0.62,
): THREE.BufferGeometry {
  if (geo.userData.v14AoBaked) return geo;

  const pos = geo.getAttribute("position") as THREE.BufferAttribute | undefined;
  if (!pos) return geo;
  if (!geo.getAttribute("normal")) geo.computeVertexNormals();
  const norm = geo.getAttribute("normal") as THREE.BufferAttribute;
  const color = ensureColorAttribute(geo);

  let minY = Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  const span = Math.max(1, maxY - minY);

  for (let i = 0; i < pos.count; i++) {
    const t = Math.max(0, Math.min(1, (pos.getY(i) - minY) / span));
    const valleyAo = minAo + (1 - minAo) * Math.pow(t, 0.58);
    // شیب‌های تند در ارتفاع پایین حس شکاف و صخرهٔ فرورفته می‌گیرند
    const slopeFactor = Math.max(0, Math.min(1, 1 - Math.abs(norm.getY(i))));
    const creviceAo = 1 - slopeFactor * (1 - t) * 0.14;
    const ao = Math.max(minAo * 0.9, Math.min(1, valleyAo * creviceAo));

    color.setXYZ(i, color.getX(i) * ao, color.getY(i) * ao, color.getZ(i) * ao);
  }

  color.needsUpdate = true;
  geo.userData.v14AoBaked = true;
  return geo;
}

/** ایجاد جعبهٔ واحد دارای `Baked Vertex AO` ملایم در گوشه‌ها و کف (آمادهٔ استفاده در سازه‌های معماری) */
export function createAoShadedUnitBoxGeometry(bottomAo = 0.78): THREE.BoxGeometry {
  const geo = new THREE.BoxGeometry(1, 1, 1);
  const pos = geo.getAttribute("position") as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const t = pos.getY(i) + 0.5;
    const ao = bottomAo + (1 - bottomAo) * Math.pow(Math.max(0, Math.min(1, t)), 0.65);
    colors[i * 3] = ao;
    colors[i * 3 + 1] = ao;
    colors[i * 3 + 2] = ao;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.userData.v14AoBaked = true;
  return geo;
}
