"use client";

/**
 * perks — موتور منطق خالص کارت‌های ارتقای بین موج‌ها (Roguelite Wave Perks — فاز V5-FPS-4.1).
 *
 * ماژول خالص بدون وابستگی به React یا THREE — قابل تست مستقیم در node:test.
 * در پایان هر موج (هر ۵ سؤال)، ۳ کارت ارتقای تاکتیکی به بازیکن پیشنهاد می‌شود تا
 * سبک بازی خود را در طول مأموریت شخصی‌سازی کند.
 */

import { DEFAULT_DASH_COOLDOWN_MS } from "./constants";

export type PerkId =
  | "extended-mag"
  | "fast-hands"
  | "eagle-lens"
  | "jet-boots"
  | "nano-armor"
  | "cryo-barrel";

export interface PerkSpec {
  id: PerkId;
  titleFa: string;
  titleEn: string;
  descFa: string;
  badge: string;
  colorClass: string;
}

export type PerkSynergyId =
  | "cryo-shatter"
  | "overdrive-feed"
  | "aegis-bastion";

export interface PerkSynergySpec {
  id: PerkSynergyId;
  required: [PerkId, PerkId];
  titleFa: string;
  titleEn: string;
  descFa: string;
  badge: string;
}

export interface PerkModifiers {
  /** ضریب افزایش ظرفیت خشاب (مثلاً 0.25 = +۲۵٪ تیر بیشتر) */
  magBonusRatio: number;
  /** ضریب زمان تعویض خشاب (0.7 = ۳۰٪ سریع‌تر) */
  reloadMult: number;
  /** ثانیهٔ زمان اضافه برای هر سؤال (+۱.۵ ثانیه با Eagle Lens) */
  qTimeBonusSec: number;
  /** ضریب قدرت پرش (1.18 = +۱۸٪ ارتفاع پرش بیشتر) */
  jumpMult: number;
  /** کول‌داون جهش تاکتیکی Dash بر حسب میلی‌ثانیه (۲۸۰۰ms به‌جای ۴۰۰۰ms) */
  dashCooldownMs: number;
  /** ضریب سرعت فرار هدف‌های فریبنده (0.8 = ۲۰٪ کندتر با Cryo Barrel) */
  dodgeSpeedMult: number;
  /** هم‌افزایی‌های دوگانهٔ فعال در مأموریت فعلی */
  synergies: PerkSynergyId[];
  /** تعداد گزینه‌های غلطی که در شروع هر موج خودکار منجمد/حذف می‌شوند (Cryo Shatter) */
  autoFreezeWrongCount: number;
  /** تعداد تیر بازگشتی به خشاب با هر پاسخ درستِ بدون خطا (Overdrive Feed) */
  ammoRefundOnCorrect: number;
  /** آیا فرود از پرش بلند قفس پهپاد را در هوا خنثی می‌کند؟ (Aegis Bastion) */
  slamNeutralizesCage: boolean;
}

export const PERKS: Record<PerkId, PerkSpec> = {
  "extended-mag": {
    id: "extended-mag", titleFa: "خشاب کالیبر بالا", titleEn: "Extended Mag",
    descFa: "+۲۵٪ ظرفیت خشاب بیشتر برای تمام سلاح‌ها", badge: "🔋 +۲۵٪ خشاب",
    colorClass: "border-emerald-400/50 bg-emerald-950/85 text-emerald-200",
  },
  "fast-hands": {
    id: "fast-hands", titleFa: "دست‌های برق‌آسا", titleEn: "Fast Hands",
    descFa: "۳۰٪ سرعت تعویض خشاب (Reload) سریع‌تر", badge: "⚡ تعویض سریع",
    colorClass: "border-sky-400/50 bg-sky-950/85 text-sky-200",
  },
  "eagle-lens": {
    id: "eagle-lens", titleFa: "لنز عقاب تاکتیکی", titleEn: "Eagle Lens",
    descFa: "+۱.۵ ثانیه زمان بیشتر برای پاسخ به هر سؤال", badge: "🦅 +۱.۵ث زمان",
    colorClass: "border-amber-400/50 bg-amber-950/85 text-amber-200",
  },
  "jet-boots": {
    id: "jet-boots", titleFa: "چکمه‌های جت", titleEn: "Jet Boots",
    descFa: "+۱۸٪ ارتفاع پرش بیشتر و کاهش کول‌داون Dash به ۲.۸ ثانیه", badge: "🚀 پرش و جهش",
    colorClass: "border-violet-400/50 bg-violet-950/85 text-violet-200",
  },
  "nano-armor": {
    id: "nano-armor", titleFa: "زره نانو ایجیس", titleEn: "Nano Armor",
    descFa: "تولید فوری یک سپر محافظ (Aegis) یا بازیابی +۱ قلب", badge: "🛡️ زره نانو",
    colorClass: "border-cyan-400/50 bg-cyan-950/85 text-cyan-200",
  },
  "cryo-barrel": {
    id: "cryo-barrel", titleFa: "لولهٔ کرایو منجمد", titleEn: "Cryo Barrel",
    descFa: "۲۰٪ کاهش سرعت فرار و جاخالی هدف‌های فریبنده", badge: "❄️ کندساز هدف",
    colorClass: "border-blue-400/50 bg-blue-950/85 text-blue-200",
  },
};

export const PERK_SYNERGIES: Record<PerkSynergyId, PerkSynergySpec> = {
  "cryo-shatter": {
    id: "cryo-shatter", required: ["cryo-barrel", "eagle-lens"],
    titleFa: "انجماد خردکننده", titleEn: "Cryo Shatter",
    descFa: "انجماد و حذف خودکار ۱ گزینهٔ غلط در شروع هر موج", badge: "❄️🦅 انجماد خردکننده",
  },
  "overdrive-feed": {
    id: "overdrive-feed", required: ["extended-mag", "fast-hands"],
    titleFa: "تغذیهٔ اوردرایو", titleEn: "Overdrive Feed",
    descFa: "بازگشت فوری ۲ تیر به خشاب با هر پاسخ درستِ بدون خطا", badge: "🔋⚡ تغذیهٔ اوردرایو",
  },
  "aegis-bastion": {
    id: "aegis-bastion", required: ["nano-armor", "jet-boots"],
    titleFa: "دژ ایجیس", titleEn: "Aegis Bastion",
    descFa: "موج ضربه‌ای محافظ هنگام فرود از پرش بلند که قفس پهپاد را در هوا خنثی می‌کند", badge: "🛡️🚀 دژ ایجیس",
  },
};

export const PERK_LIST: PerkSpec[] = Object.values(PERKS);
export const PERK_SYNERGY_LIST: PerkSynergySpec[] = Object.values(PERK_SYNERGIES);

export function computePerkSynergies(owned: PerkId[]): PerkSynergyId[] {
  const has = (id: PerkId) => owned.includes(id);
  return PERK_SYNERGY_LIST
    .filter((syn) => has(syn.required[0]) && has(syn.required[1]))
    .map((syn) => syn.id);
}

export function rollPerkDraft(owned: PerkId[], wave: number, seed = 0): PerkSpec[] {
  const pool = PERK_LIST.filter((p) => p.id === "nano-armor" || !owned.includes(p.id));
  const source = pool.length >= 3 ? pool : PERK_LIST;
  const copy = [...source];
  let state = (wave * 2654435761 + seed * 1013904223 + owned.length * 374761393) >>> 0;
  for (let i = copy.length - 1; i > 0; i--) {
    state = (state * 1664525 + 1013904223) >>> 0;
    const j = state % (i + 1);
    const tmp = copy[i]!;
    copy[i] = copy[j]!;
    copy[j] = tmp;
  }
  return copy.slice(0, 3);
}

export function computePerkModifiers(owned: PerkId[]): PerkModifiers {
  const has = (id: PerkId) => owned.includes(id);
  const synergies = computePerkSynergies(owned);
  return {
    magBonusRatio: has("extended-mag") ? 0.25 : 0,
    reloadMult: has("fast-hands") ? 0.7 : 1.0,
    qTimeBonusSec: has("eagle-lens") ? 1.5 : 0,
    jumpMult: has("jet-boots") ? 1.18 : 1.0,
    dashCooldownMs: has("jet-boots") ? 2800 : DEFAULT_DASH_COOLDOWN_MS,
    dodgeSpeedMult: has("cryo-barrel") ? 0.8 : 1.0,
    synergies,
    autoFreezeWrongCount: synergies.includes("cryo-shatter") ? 1 : 0,
    ammoRefundOnCorrect: synergies.includes("overdrive-feed") ? 2 : 0,
    slamNeutralizesCage: synergies.includes("aegis-bastion"),
  };
}
