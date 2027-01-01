"use client";

/**
 * فهرست سلاح‌های بازی شوتر — استخراج از fps-game.tsx در گام ۲ refactor
 * + ارتقای نسل پنجم (V5-FPS-4.2: پوسته‌های تسلط سلاح Weapon Mastery Skins)
 */

import { WeaponId, WeaponSkinId } from "./types";

export interface WeaponSpec {
  id: WeaponId;
  name: string;
  tag: string;
  badge: string;
  preview: string;
  cooldown: number; // ms
  recoilKick: number;
  fovDelta: number;
  bodyColor: string;
  accentColor: string;
  muzzleColor: string;
  tracerColor: string;
  barrelLen: number;
  hasScope?: boolean;
  /** فاز U6: ظرفیت خشاب (تعداد تیر قبل از تعویض خشاب) و زمان تعویض (میلی‌ثانیه) */
  magSize: number;
  reloadMs: number;
  /** فاز V4-FPS-4.1: ضریب پراکندگی تیر حین حرکت/دویدن (اسپری پویا) */
  spreadMove: number;
}

export interface WeaponSkinSpec {
  id: WeaponSkinId;
  nameFa: string;
  nameEn: string;
  badge: string;
  descFa: string;
  preview: string;
  /** اگر null باشد از رنگ پیش‌فرض هر سلاح استفاده می‌شود */
  bodyColor: string | null;
  accentColor: string | null;
  emissiveColor: string;
  emissiveBase: number;
  metalness: number;
  roughness: number;
}

export const WEAPON_SKINS: Record<WeaponSkinId, WeaponSkinSpec> = {
  standard: {
    id: "standard",
    nameFa: "سرامیک آلپ استاندارد",
    nameEn: "Alpine Ceramic",
    badge: "🔩 استاندارد",
    descFa: "بدنهٔ سرامیکی سفید با نوارهای نارنجی ایمنی و کپسول فیروزه‌ای",
    preview: "from-slate-100 via-orange-500 to-slate-800",
    bodyColor: null,
    accentColor: null,
    emissiveColor: "#000000",
    emissiveBase: 0,
    metalness: 0.36,
    roughness: 0.28,
  },
  emerald: {
    id: "emerald",
    nameFa: "زمرد منشوری",
    nameEn: "Emerald Prism",
    badge: "💎 زمرد",
    descFa: "آلیاژ کریستالی سبز زمردی با بازتاب منشوری",
    preview: "from-emerald-400 via-teal-600 to-emerald-950",
    bodyColor: "#064e3b",
    accentColor: "#34d399",
    emissiveColor: "#10b981",
    emissiveBase: 0.28,
    metalness: 0.88,
    roughness: 0.18,
  },
  cyber: {
    id: "cyber",
    nameFa: "پالس سایبر",
    nameEn: "Cyber Pulse",
    badge: "⚡ سایبر",
    descFa: "بدنهٔ فیبرکربن بنفش-نئونی با رگه‌های سیان درخشان",
    preview: "from-fuchsia-500 via-purple-700 to-cyan-500",
    bodyColor: "#1e1b4b",
    accentColor: "#22d3ee",
    emissiveColor: "#d946ef",
    emissiveBase: 0.42,
    metalness: 0.85,
    roughness: 0.2,
  },
  imperial: {
    id: "imperial",
    nameFa: "طلای سلطنتی",
    nameEn: "Imperial Gold",
    badge: "👑 طلایی",
    descFa: "روکش طلای ۲۴ عیار آینه‌ای مخصوص استادان واژه",
    preview: "from-yellow-300 via-amber-500 to-yellow-900",
    bodyColor: "#b45309",
    accentColor: "#fef08a",
    emissiveColor: "#f59e0b",
    emissiveBase: 0.34,
    metalness: 0.96,
    roughness: 0.12,
  },
};

export const WEAPON_SKIN_LIST: WeaponSkinSpec[] = Object.values(WEAPON_SKINS);

export const WEAPONS: Record<WeaponId, WeaponSpec> = {
  rifle: {
    id: "rifle",
    name: "بلستر تهاجمی",
    tag: "متعادل · پرتو لیزر فیروزه‌ای",
    badge: "🔫 رایفل",
    preview: "from-slate-100 via-orange-500 to-cyan-500",
    cooldown: 480,
    recoilKick: 1.0,
    fovDelta: 0,
    bodyColor: "#eef2f8",
    accentColor: "#f26f1d",
    muzzleColor: "#ff9d2e",
    tracerColor: "#2ef2ff",
    barrelLen: 0.56,
    magSize: 12,
    reloadMs: 1100,
    spreadMove: 1.0,
  },
  smg: {
    id: "smg",
    name: "بلستر رگباری",
    tag: "شلیک سریع · لگد کم",
    badge: "⚡ اس‌ام‌جی",
    preview: "from-cyan-400 via-orange-500 to-blue-900",
    cooldown: 260,
    recoilKick: 0.55,
    fovDelta: 3,
    bodyColor: "#e6edf7",
    accentColor: "#f26f1d",
    muzzleColor: "#ff9d2e",
    tracerColor: "#2ef2ff",
    barrelLen: 0.38,
    magSize: 20,
    reloadMs: 900,
    spreadMove: 1.25,
  },
  shotgun: {
    id: "shotgun",
    name: "شاتگان سنگین",
    tag: "لگد کوبنده · لولهٔ پهن",
    badge: "💥 شاتگان",
    preview: "from-red-500 to-zinc-900",
    cooldown: 720,
    recoilKick: 1.75,
    fovDelta: 2,
    bodyColor: "#451a03",
    accentColor: "#ef4444",
    muzzleColor: "#fb923c",
    tracerColor: "#f97316",
    barrelLen: 0.5,
    magSize: 6,
    reloadMs: 1400,
    spreadMove: 1.45,
  },
  sniper: {
    id: "sniper",
    name: "تک‌تیرانداز",
    tag: "زوم اپتیکی · دقت لیزری",
    badge: "🎯 اسنایپر",
    preview: "from-emerald-400 to-slate-900",
    cooldown: 680,
    recoilKick: 1.4,
    fovDelta: -14,
    bodyColor: "#14532d",
    accentColor: "#34d399",
    muzzleColor: "#a7f3d0",
    tracerColor: "#10b981",
    barrelLen: 0.78,
    hasScope: true,
    magSize: 5,
    reloadMs: 1500,
    spreadMove: 0.4,
  },
};

export const WEAPON_LIST: WeaponSpec[] = Object.values(WEAPONS);
