/**
 * تایپ‌ها و ثابت‌های «مار و پله واژگانی» — فاز ۱ نقشهٔ راه جامع بازطراحی و ارتقای مار و پله.
 * شامل قراردادهای بوردهای چندگانه، مولد رویه‌ای Seeded، خانه‌های ویژه و شخصیت‌های ربات با حفظ سازگاری عقب‌رو.
 */

import { Dice1, Dice2, Dice3, Dice4, Dice5, Dice6, type LucideIcon } from "lucide-react";

export const GAME_KEY = "snakes-ladders";
export const ALL_LESSON = -1;
export const MIN_POOL = 5;
/** مدت هر پلهٔ حرکت مهره (ms) — هم‌زمان با transition هر گام */
export const STEP_MS = 120;
/** مدت سُرش واحد مار/پله (ms) — یک transition طولانی به مقصد */
export const JUMP_MS = 520;
/** تأخیر «فکر کردن» ربات (ms) */
export const BOT_DELAY = 900;
/** احتمال پاسخ درست ربات (۶۵٪ — پیش‌فرض G5-03 وقتی دادهٔ تطبیقی کافی نیست) */
export const BOT_SKILL = 0.65;
export const BOT_SKILL_MIN = 0.35;
export const BOT_SKILL_MAX = 0.9;
/** حداقل دورهای دارای داده برای فعال‌شدن تطبیق */
export const ADAPTIVE_MIN_ROUNDS = 3;

/** تعداد چرخش تصادفی تاس قبل از ثابت‌شدن عدد نهایی */
export const DICE_FLIPS = 5;

/** مارها و پله‌های پیش‌فرض (سازگاری عقب‌رو با بورد کلاسیک) */
export const SNAKES: Record<number, number> = { 16: 6, 48: 30, 62: 19, 64: 60, 87: 24, 93: 73, 95: 75, 98: 78 };
export const LADDERS: Record<number, number> = { 4: 14, 9: 31, 20: 38, 28: 84, 40: 59, 51: 67, 63: 81, 71: 91 };

export type Phase = "setup" | "playing" | "done";
export type Mode = "hotseat" | "bot";
export type CatKey = "all" | "vocabulary" | "grammar";

/** شناسه‌های ۵ آرکتایپ بورد بازی (۴ بورد دست‌ساز + ۱ بورد رویه‌ای Seeded) */
export type BoardId = "classic" | "blitz" | "tactical" | "dragon" | "daily-seeded";

/** انواع خانه‌های ویژهٔ تاکتیکی روی تخته (roguelike / puzzle) */
export type SpecialTileKind = "shield" | "boost" | "loaded-dice" | "star";

/** شخصیت‌های هوش مصنوعی ربات (game-ai / utility-ai) */
export type BotPersona = "steady" | "aggressive" | "adaptive";

/** حالت پرتاب تاس (عادی ۱..۶، دقیق ۱..۳، بلند ۴..۶) */
export type DiceChoiceMode = "standard" | "low" | "high";

/** ساختار دادهٔ استاندارد تعریف یک بورد مار و پله */
export interface BoardDefinition {
  id: BoardId;
  title: string;
  subtitle: string;
  badge: string;
  seed?: number;
  /** سر مار → دم مار (head > tail) */
  snakes: Record<number, number>;
  /** پایهٔ پله → بالای پله (base < top) */
  ladders: Record<number, number>;
  /** خانه‌های ویژهٔ تاکتیکی (شمارهٔ خانه → نوع خانهٔ ویژه) */
  specials: Record<number, SpecialTileKind>;
}

/** هندسهٔ محاسبه‌شدهٔ یک مار برای رندر SVG */
export interface SnakePathGeom {
  head: number;
  tail: number;
  d: string;
  hc: { x: number; y: number };
}

/** هندسهٔ محاسبه‌شدهٔ یک پله برای رندر SVG */
export interface LadderGeom {
  base: number;
  top: number;
  railA: string;
  railB: string;
  rungs: string[];
}

/** مجموعهٔ کامل مسیرهای SVG یک بورد */
export interface BoardGeometry {
  snakes: SnakePathGeom[];
  ladders: LadderGeom[];
}

/** نتیجهٔ اعتبارسنجی گراف بورد (نبود تداخل، نبود حلقه و دسترس‌پذیری خانهٔ ۱۰۰) */
export interface BoardValidationResult {
  valid: boolean;
  reachable100: boolean;
  errors: string[];
}

/** موجودی آیتم‌های تاکتیکی هر بازیکن در طول دور */
export interface PlayerInventory {
  shields: number;
  loadedDice: number;
  stars: number;
}

export interface Player {
  name: string;
  isBot: boolean;
  /** اندیس رنگ مهره در TOKEN_BG */
  ci: number;
  persona?: BotPersona;
}

export interface PStats {
  asked: number;
  correct: number;
  wrong: number;
}

/** سفر یک بازیکن روی تخته — مبنای ستاره‌بندی صفحهٔ نتیجه (پله ‎+۱، مار ‎−۱) */
export interface Journey {
  up: number;
  down: number;
  shieldsUsed?: number;
  specialsHit?: number;
}

/** شکل رکورد شخصی — سریع‌ترین پیروزی (ثانیه؛ کمتر = بهتر) */
export interface BestRecord {
  time: number;
}

/** رکورد یک اشتباه در طول مسابقه برای نمایش در پنل «نکات برای مرور» (`DoneView`) */
export interface MatchMistake {
  qNum: number;
  playerName: string;
  prompt: string;
  chosen: string;
  correct: string;
  explanation?: string;
  category: "vocabulary" | "grammar";
  lesson: number;
}

/** وضعیت بنر تحویل نوبت شفاف در حالت چندنفره (Hotseat) */
export interface TurnHandoffInfo {
  key: number;
  playerIndex: number;
  isBonusTurn: boolean;
}

/** رنگ مهرهٔ هر بازیکن — بازیکن چهارم muted-foreground (قاعدهٔ پالت پروژه) */
export const TOKEN_BG = ["bg-emerald-500", "bg-amber-500", "bg-teal-500", "bg-muted-foreground"] as const;

export const DICE_ICONS: Record<number, LucideIcon> = {
  1: Dice1,
  2: Dice2,
  3: Dice3,
  4: Dice4,
  5: Dice5,
  6: Dice6,
};

export function lessonLabel(l: number): string {
  return l === 0 ? "جمع‌بندی" : `درس ${l.toLocaleString("fa-IR")}`;
}

export function wrongIndexOf(q: { answer: number }): number {
  const wrongs = [0, 1, 2, 3].filter((i) => i !== q.answer);
  return wrongs[Math.floor(Math.random() * wrongs.length)] ?? q.answer;
}

/** اعتبارسنجی شمارهٔ درس در برابر دروس کتاب فعال */
export function resolveSnakesLesson(
  lesson: number,
  lessons: readonly (number | { lesson: number })[],
): number {
  if (lesson === ALL_LESSON) return ALL_LESSON;
  const nums = lessons.map((item) => (typeof item === "number" ? item : item.lesson));
  return nums.includes(lesson) ? lesson : ALL_LESSON;
}
