/**
 * تایپ‌ها/ثابت‌های «نقشه ماجراجویی» — تفکیک مکانیکی از adventure-map-game.tsx
 * به همراه پشتیبانی از یادگارهای تقویتی (`RelicId` — فاز ۲-۱).
 */

import { Crown, Headphones, Link2, ListChecks, Shuffle, type LucideIcon } from "lucide-react";
import type { RelicId } from "./relics";

export type { RelicId } from "./relics";

export type Phase = "setup" | "map" | "challenge" | "done";

/** انواع مینی‌چالش: ۰ آزمون، ۱ حروف جابه‌جا، ۲ جفت‌سازی، ۳ شنیداری، ۴ خوان آخر (۳موجی) */
export type StageType = 0 | 1 | 2 | 3 | 4;

export const GAME_KEY = "adventure-map";
export const ALL_LESSONS = -1;
export const TOTAL_STAGES = 8;
export const MAX_STARS = 24;
/** ترتیب پیش‌فرض چرخه — مرحلهٔ ۸ همواره «خوان آخر» (۴) است */
export const DEFAULT_ORDER: StageType[] = [0, 1, 2, 3, 0, 1, 2, 4];

export const STAGE_META: { label: string; icon: LucideIcon }[] = [
  { label: "آزمون واژه", icon: ListChecks },
  { label: "حروف جابه‌جا", icon: Shuffle },
  { label: "جفت‌سازی", icon: Link2 },
  { label: "شنیداری", icon: Headphones },
  { label: "خوان آخر", icon: Crown },
];

/** فقط واژه‌های تک‌کلمه‌ای لاتینِ ۳ تا ۱۲ حرفی وارد چالش حروف جابه‌جا می‌شوند */
export const WORD_RE = /^[A-Za-z]{3,12}$/;

export interface QuizQ {
  word: string;
  meaning: string;
  options: string[];
  answer: number;
}

export interface Tile {
  id: number;
  letter: string;
}

export interface MatchCard {
  id: number;
  side: "en" | "fa";
  word: string;
  meaning: string;
}

export interface SpellEntry {
  word: string;
  meaning: string;
}

/** وضعیت نبرد سه‌موجی «خوان آخر» (مرحلهٔ ۸) */
export interface BossState {
  /** ۰ = موج شنیداری، ۱ = موج جفت‌سازی، ۲ = موج آزمون نهایی */
  wave: 0 | 1 | 2;
  totalWaves: 3;
  listenQ: QuizQ;
  matchCards: MatchCard[];
  quizQuestions: QuizQ[];
}

export interface BestRec {
  score: number;
}

/** پیشرفت ذخیره‌شدهٔ ماجراجویی در localStorage و همگام‌سازی ابری */
export interface AdventureProgress {
  stars: number[];
  done: boolean[];
  order?: StageType[] | null;
  relics?: RelicId[];
  /** واژگان استفاده‌شده در مراحل قبلی — جلوگیری از تکرار پس از رفرش */
  usedWordIds?: string[];
  /** واژگان خطاشده در مراحل ۱ تا ۷ — تغذیهٔ اولویت‌دار خوان آخر */
  missedWordIds?: string[];
}

/** وضعیت مینی‌چالش جاری — هر نوع، فیلدهای خودش را پر می‌کند */
export interface ChallengeState {
  idx: number;
  type: StageType;
  errors: number;
  shieldUsed?: boolean;
  hintUsed?: boolean;
  eliminatedOptions?: number[];
  hintPairIds?: number[];
  questions: QuizQ[];
  qIdx: number;
  picked: number | null;
  word: string;
  meaning: string;
  tiles: Tile[];
  slots: (number | null)[];
  /** صف واژگان حروف جابه‌جا در مراحل ۴ تا ۷ (۲ واژه) */
  spellQueue?: SpellEntry[];
  spellIdx?: number;
  shake: boolean;
  cards: MatchCard[];
  sel: number | null;
  matchedIds: number[];
  wrongIds: number[];
  saidIds: number[];
  /** دادهٔ نبرد سه‌موجی هنگام `type === 4` */
  boss?: BossState | null;
  resultStars: number | null;
  timeSecs: number;
  missed: { front: string; back: string }[];
  unlockedRelicSlot?: number | null;
  xpAwarded?: number;
}
