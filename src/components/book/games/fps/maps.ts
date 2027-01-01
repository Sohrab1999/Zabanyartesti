"use client";

/**
 * فهرست ۸ نقشهٔ بزرگ چندبخشی شوتر اول‌شخص (`Mega-Arenas` — `FPS v13 Phase 3`)
 * با ابعاد ۳۶×۷۲ متر تا ۶۸×۶۸ متر، دید افق گسترش‌یافته (`fogNear`/`fogFar`) و کالیبراسیون سلاح تخصصی.
 */

import { MapId, WeaponId } from "./types";

export interface MapSpec {
  id: MapId;
  name: string;
  tag: string;
  badge: string;
  preview: string;
  sizeLabel: string;
  zonesCount: number;
  maxElevation: number;
  recommendedWeapon: WeaponId;
  engagementRangeLabel: string;
  skyTop: string;
  skyBot: string;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  groundA: string;
  groundB: string;
  gridColor: string;
  wallColor: string;
  wallEmissive: string;
  sunColor: string;
  sunInt: number;
  ambInt: number;
  accentColor: string;
  hasSnow?: boolean;
  hasStars?: boolean;
  hasPillars?: boolean;
  hasCrates?: boolean;
  hasNeon?: boolean;
  hasLowGravity?: boolean;
}

export const MAPS: Record<MapId, MapSpec> = {
  range: {
    id: "range", name: "قطار آلپ", tag: "قطار ۵-واگنهٔ واقعی · پل‌های فلزی و ۲ خط موازی قابل پرش",
    badge: "🚆 قطار آلپ", preview: "from-sky-400 via-blue-500 to-emerald-500",
    sizeLabel: "۳۶×۷۲ متر · ۵ واگن متصل", zonesCount: 5, maxElevation: 2.4,
    recommendedWeapon: "smg", engagementRangeLabel: "نبرد سرعتی میان‌واگنی (SMG · ۳ تا ۱۴ متر)",
    skyTop: "#2b86e6", skyBot: "#8ad0fb", fogColor: "#bde5fc", fogNear: 42, fogFar: 138,
    groundA: "#64bd47", groundB: "#52a838", gridColor: "#89d65c",
    wallColor: "#2570c7", wallEmissive: "#082042", sunColor: "#fff8e1",
    sunInt: 1.65, ambInt: 0.88, accentColor: "#f26f1d",
  },
  arch: {
    id: "arch", name: "طاق باستانی", tag: "حیاط ۳بخشی · رواق‌های جناحی، پل سنگی و برج‌های شمالی",
    badge: "🏛️ طاق‌دار", preview: "from-amber-600 via-stone-600 to-stone-900",
    sizeLabel: "۴۸×۵۲ متر · ۴ زون تاکتیکی", zonesCount: 4, maxElevation: 2.85,
    recommendedWeapon: "rifle", engagementRangeLabel: "برد میانی متوازن (Rifle · ۶ تا ۲۰ متر)",
    skyTop: "#451a03", skyBot: "#fdba74", fogColor: "#d6a273", fogNear: 36, fogFar: 122,
    groundA: "#57534e", groundB: "#44403c", gridColor: "#f59e0b",
    wallColor: "#78716c", wallEmissive: "#451a03", sunColor: "#fb923c",
    sunInt: 1.8, ambInt: 0.55, accentColor: "#f97316", hasPillars: true,
  },
  snow: {
    id: "snow", name: "قلعهٔ برفی", tag: "پایگاه کوهستانی دوطبقه · زیرگذر گرم‌خانه و برج رادار",
    badge: "❄️ برفی", preview: "from-slate-800 via-sky-900 to-cyan-200",
    sizeLabel: "۵۰×۵۴ متر · ۴ زون کوهستانی", zonesCount: 4, maxElevation: 2.85,
    recommendedWeapon: "rifle", engagementRangeLabel: "برد میانی و دیدبانی (Rifle · ۶ تا ۲۲ متر)",
    skyTop: "#0c1929", skyBot: "#334155", fogColor: "#1e293b", fogNear: 38, fogFar: 126,
    groundA: "#e2e8f0", groundB: "#cbd5e1", gridColor: "#38bdf8",
    wallColor: "#475569", wallEmissive: "#0ea5e9", sunColor: "#e0f2fe",
    sunInt: 1.3, ambInt: 0.85, accentColor: "#38bdf8", hasSnow: true, hasStars: true,
  },
  dust: {
    id: "dust", name: "بازار کویر", tag: "کوچه‌های جناحی CQB · پله‌های پشت‌بام و پل چوبی میانی",
    badge: "🏜️ داست", preview: "from-orange-400 via-amber-500 to-yellow-800",
    sizeLabel: "۵۲×۵۲ متر · ۴ زون CQB", zonesCount: 4, maxElevation: 2.6,
    recommendedWeapon: "shotgun", engagementRangeLabel: "نبرد نزدیک و بام‌ها (Shotgun · ۲ تا ۱۲ متر)",
    skyTop: "#3b82b6", skyBot: "#f0d3a5", fogColor: "#dfbe8f", fogNear: 44, fogFar: 134,
    groundA: "#d97706", groundB: "#b45309", gridColor: "#f59e0b",
    wallColor: "#92400e", wallEmissive: "#451a03", sunColor: "#fff1d0",
    sunInt: 1.5, ambInt: 0.56, accentColor: "#f59e0b", hasCrates: true,
  },
  cyber: {
    id: "cyber", name: "شهر نئون", tag: "بزرگراه سایبری چندلایه · پیاده‌روهای معلق و برج پرشتاب",
    badge: "⚡ نئون", preview: "from-fuchsia-700 via-purple-900 to-slate-950",
    sizeLabel: "۵۴×۵۶ متر · ۵ زون چندلایه", zonesCount: 5, maxElevation: 3.0,
    recommendedWeapon: "smg", engagementRangeLabel: "جنگ متحرک پرشتاب (SMG · ۴ تا ۱۶ متر)",
    skyTop: "#05030f", skyBot: "#1e1b4b", fogColor: "#0f0728", fogNear: 40, fogFar: 132,
    groundA: "#090d16", groundB: "#111827", gridColor: "#ec4899",
    wallColor: "#1f2937", wallEmissive: "#a855f7", sunColor: "#f0abfc",
    sunInt: 1.2, ambInt: 0.55, accentColor: "#22d3ee",
    hasStars: true, hasNeon: true, hasPillars: true,
  },
  orbital: {
    id: "orbital", name: "عرشهٔ مداری", tag: "ایستگاه فضایی دو-بالمه · پل فرماندهی شیشه‌ای ۳.۴m",
    badge: "🛰️ مداری", preview: "from-indigo-950 via-cyan-900 to-slate-950",
    sizeLabel: "۵۶×۶۰ متر · ۵ زون فضایی", zonesCount: 5, maxElevation: 3.4,
    recommendedWeapon: "sniper", engagementRangeLabel: "اسنایپر برد بلند (Sniper · ۱۲ تا ۳۶ متر)",
    skyTop: "#020617", skyBot: "#0f172a", fogColor: "#081226", fogNear: 44, fogFar: 146,
    groundA: "#1e293b", groundB: "#0f172a", gridColor: "#38bdf8",
    wallColor: "#334155", wallEmissive: "#0284c7", sunColor: "#bae6fd",
    sunInt: 1.55, ambInt: 0.68, accentColor: "#38bdf8",
    hasStars: true, hasNeon: true, hasPillars: true, hasLowGravity: true,
  },
  citadel: {
    id: "citadel", name: "ارگ کوهستانی", tag: "دژ ۳سطحی · دو برج نگهبانی، پل معلق و صحن بالایی",
    badge: "🏰 ارگ ۳سطحی", preview: "from-rose-900 via-amber-800 to-stone-950",
    sizeLabel: "۶۴×۶۴ متر · ۵ زون ۳سطحی", zonesCount: 5, maxElevation: 3.2,
    recommendedWeapon: "shotgun", engagementRangeLabel: "یورش ۳سطحی و دالان‌ها (Shotgun · ۳ تا ۱۴ متر)",
    skyTop: "#1c0a00", skyBot: "#7c2d12", fogColor: "#431407", fogNear: 46, fogFar: 150,
    groundA: "#292524", groundB: "#1c1917", gridColor: "#fb923c",
    wallColor: "#44403c", wallEmissive: "#9a3412", sunColor: "#fed7aa",
    sunInt: 1.75, ambInt: 0.62, accentColor: "#fb923c",
    hasPillars: true, hasCrates: true,
  },
  nexus: {
    id: "nexus", name: "نکسوس مرکزی", tag: "آرنای عظیم ۴جناحی · هستهٔ انرژی، پل‌های متقاطع و ۴ تلپورت",
    badge: "🧬 نکسوس", preview: "from-emerald-900 via-teal-900 to-slate-950",
    sizeLabel: "۶۸×۶۸ متر · ۶ زون عظیم", zonesCount: 6, maxElevation: 3.2,
    recommendedWeapon: "sniper", engagementRangeLabel: "تک‌تیراندازی عمیق (Sniper · ۱۴ تا ۴۲ متر)",
    skyTop: "#022c22", skyBot: "#0f172a", fogColor: "#042f2e", fogNear: 48, fogFar: 156,
    groundA: "#0f172a", groundB: "#064e3b", gridColor: "#10b981",
    wallColor: "#1e293b", wallEmissive: "#059669", sunColor: "#a7f3d0",
    sunInt: 1.45, ambInt: 0.66, accentColor: "#34d399",
    hasStars: true, hasNeon: true, hasPillars: true,
  },
};

export const MAP_LIST: MapSpec[] = Object.values(MAPS);
