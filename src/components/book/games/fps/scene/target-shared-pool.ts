/**
 * target-shared-pool.ts — استخر هندسه و متریال مشترک ماژول‌سطح برای پهپادهای هدف (`V6-OPT-2.1` و `Phase 4 FPS v9`)
 * شامل شاسی زرهی پشت نمایشگر، دو ناسل پیشران کناری (`Thruster Nacelles`)، نازل یونی و پایهٔ صنعتی سنگین.
 */

import * as THREE from "three";
import { TARGET_R } from "../constants";

/** هندسهٔ کرهٔ نامرئی تشخیص اصابت پرتو (`Hitbox Sphere`) */
export const SHARED_HIT_SPHERE_GEO = new THREE.SphereGeometry(TARGET_R * 1.25, 16, 16);

/** هندسهٔ حلقهٔ بیرونی چرخان پهپاد */
export const SHARED_OUTER_RING_GEO = new THREE.TorusGeometry(TARGET_R, 0.07, 14, 42);

/** هندسهٔ حلقهٔ میانی بنفش پهپاد */
export const SHARED_INNER_RING_GEO = new THREE.TorusGeometry(TARGET_R * 0.74, 0.04, 12, 32);

/** هندسهٔ هستهٔ کریستالی هشت‌وجهی پهپاد */
export const SHARED_CORE_GEO = new THREE.OctahedronGeometry(0.38, 0);

/** هندسهٔ صفحهٔ نمایش برچسب واژه */
export const SHARED_LABEL_PLANE_GEO = new THREE.PlaneGeometry(2.35, 1.18);

/** هندسهٔ شاسی زرهی پشت تابلوی واژه برای حذف ظاهر برچسب کاغذی (`VIS-07`) */
export const SHARED_TARGET_BACKING_GEO = new THREE.BoxGeometry(2.44, 1.26, 0.06);

/** هندسهٔ ناسل پیشران کناری چپ و راست پهپاد هدف */
export const SHARED_NACELLE_BODY_GEO = new THREE.CylinderGeometry(0.11, 0.14, 0.56, 12);

/** هندسهٔ نازل پیشران یونی زیر هر ناسل */
export const SHARED_NACELLE_NOZZLE_GEO = new THREE.ConeGeometry(0.095, 0.22, 10);

/** هندسهٔ پایهٔ نگهدارندهٔ زیرین پهپاد */
export const SHARED_STAND_GEO = new THREE.CylinderGeometry(0.05, 0.08, 1.1, 10);

/** هندسهٔ کفی هشت‌ضلعی سنگین زیر ستون پهپاد */
export const SHARED_STAND_BASE_GEO = new THREE.CylinderGeometry(0.26, 0.34, 0.12, 8);

/** متریال نامرئی مشترک برای کرهٔ تشخیص برخورد */
export const SHARED_HIT_MAT = new THREE.MeshBasicMaterial({
  transparent: true,
  opacity: 0,
  depthWrite: false,
});

/** متریال مشترک حلقهٔ میانی بنفش پهپاد */
export const SHARED_INNER_RING_MAT = new THREE.MeshStandardMaterial({
  color: "#a855f7",
  emissive: "#7e22ce",
  emissiveIntensity: 0.42,
  metalness: 0.78,
  roughness: 0.26,
});

/** متریال مشترک هستهٔ کهربایی پهپاد */
export const SHARED_CORE_MAT = new THREE.MeshStandardMaterial({
  color: "#fbbf24",
  emissive: "#f59e0b",
  emissiveIntensity: 0.55,
  metalness: 0.62,
  roughness: 0.22,
});

/** متریال مشترک ستون نگهدارندهٔ زیرین پهپاد */
export const SHARED_STAND_MAT = new THREE.MeshStandardMaterial({
  color: "#334155",
  metalness: 0.84,
  roughness: 0.28,
});

/** متریال زره فولادی تیره برای شاسی پشت نمایشگر و ناسل‌های کناری */
export const SHARED_CHASSIS_MAT = new THREE.MeshStandardMaterial({
  color: "#1e293b",
  metalness: 0.88,
  roughness: 0.26,
});

/** متریال درخشان پیشران یونی زیر ناسل‌های پهپاد */
export const SHARED_THRUSTER_GLOW_MAT = new THREE.MeshStandardMaterial({
  color: "#38bdf8",
  emissive: "#0284c7",
  emissiveIntensity: 1.15,
  metalness: 0.5,
  roughness: 0.2,
});

// ─── استخر ربات کروی بنفش چشم‌فیروزه‌ای (`Reference v12`) ───
export const SHARED_BOT_BODY_GEO = new THREE.SphereGeometry(0.42, 18, 16);
export const SHARED_BOT_VISOR_GEO = new THREE.SphereGeometry(0.33, 14, 12);
export const SHARED_BOT_EAR_GEO = new THREE.ConeGeometry(0.105, 0.26, 6);
export const SHARED_BOT_EYE_GEO = new THREE.CapsuleGeometry(0.052, 0.11, 6, 10);
export const SHARED_BOT_LIMB_GEO = new THREE.CapsuleGeometry(0.072, 0.16, 6, 8);
export const SHARED_BOT_BELT_GEO = new THREE.TorusGeometry(0.39, 0.042, 8, 22);

export const SHARED_BOT_PURPLE_MAT = new THREE.MeshStandardMaterial({
  color: "#7646bd",
  metalness: 0.42,
  roughness: 0.22,
});

export const SHARED_BOT_LAVENDER_MAT = new THREE.MeshStandardMaterial({
  color: "#b497e6",
  metalness: 0.56,
  roughness: 0.28,
});

export const SHARED_BOT_VISOR_MAT = new THREE.MeshStandardMaterial({
  color: "#241445",
  metalness: 0.52,
  roughness: 0.28,
});

export const SHARED_BOT_EYE_CYAN_MAT = new THREE.MeshStandardMaterial({
  color: "#5ef7ff",
  emissive: "#2ef2ff",
  emissiveIntensity: 1.55,
  metalness: 0.18,
  roughness: 0.14,
});

