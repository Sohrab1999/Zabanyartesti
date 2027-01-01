/**
 * duel-bot-ai.ts — هوش مصنوعی حریف در بازی «دوئل» بر پایهٔ اسکیل `ai-behavior-trees-utility-ai`.
 * شامل ۳ شخصیت ربات (`steady`, `aggressive`, `adaptive`) و ۴ ملاحظهٔ نرمال‌شدهٔ `0..1`
 * برای محاسبهٔ پویا و واقع‌گرایانهٔ دقت پاسخ، زمان واکنش (`reactionDelayMs`) و نوار طناب‌کشی (`Tug-of-War`).
 */

import type { QuizQuestionSeed } from "@/data/types";
import {
  clamp01,
  evaluateConsiderations,
  inverseLerp01,
  quadratic01,
  sigmoid01,
  smoothstep01,
} from "../kit/utility-ai";

export type DuelOpponentMode = "bot" | "human";
export type DuelBotPersona = "steady" | "aggressive" | "adaptive";

export interface DuelBotPersonaMeta {
  id: DuelBotPersona;
  nameFa: string;
  subtitleFa: string;
  badgeFa: string;
  baseAccuracy: number;
  minDelayMs: number;
  maxDelayMs: number;
}

export interface DuelBotRoundInput {
  q: QuizQuestionSeed;
  botOrder: readonly number[];
  persona: DuelBotPersona;
  humanWins: number;
  botWins: number;
  humanStreak: number;
  roundNum: number;
  totalRounds: number;
}

export interface DuelBotRoundPlan {
  pickedDisplayIdx: number;
  pickedOriginalIdx: number;
  willBeCorrect: boolean;
  reactionDelayMs: number;
  effectiveAccuracy01: number;
  focusUtility01: number;
  statusLabelFa: string;
  considerations: {
    scoreDeficitUrgency01: number;
    questionComplexity01: number;
    streakPressure01: number;
    roundClimax01: number;
  };
}

export const DUEL_BOT_PERSONAS: ReadonlyArray<DuelBotPersonaMeta> = [
  {
    id: "steady",
    nameFa: "ربات کوشا",
    subtitleFa: "دقت متعادل (۵۸٪) · سرعت پاسخ آرام و پیوسته",
    badgeFa: "محتاط",
    baseAccuracy: 0.58,
    minDelayMs: 2400,
    maxDelayMs: 4900,
  },
  {
    id: "aggressive",
    nameFa: "رقیب سرعتی",
    subtitleFa: "واکنش برق‌آسا (۱.۴ تا ۳.۲ ثانیه) · دقت تهاجمی (۶۸٪)",
    badgeFa: "سرعتی",
    baseAccuracy: 0.68,
    minDelayMs: 1350,
    maxDelayMs: 3200,
  },
  {
    id: "adaptive",
    nameFa: "استاد تطبیقی",
    subtitleFa: "تنظیم هوشمند دقت و سرعت بر اساس اختلاف امتیاز و روند بازی",
    badgeFa: "هوشمند",
    baseAccuracy: 0.64,
    minDelayMs: 1650,
    maxDelayMs: 4100,
  },
];

export function getDuelBotMeta(persona: DuelBotPersona): DuelBotPersonaMeta {
  return DUEL_BOT_PERSONAS.find((p) => p.id === persona) ?? DUEL_BOT_PERSONAS[2]!;
}

/** محاسبهٔ درصد طناب‌کشی (`0..100`؛ ۵۰ = مساوی، بالاتر از ۵۰ = برتری بازیکن ۱) */
export function computeTugOfWarRatio(wins1: number, wins2: number, totalRounds: number): number {
  const maxSpan = Math.max(3, Math.ceil(totalRounds / 2));
  const diff = wins1 - wins2;
  const normalized = inverseLerp01(diff, -maxSpan, maxSpan);
  return Math.round(clamp01(normalized) * 100);
}

/** ارزیابی ۴ ملاحظهٔ نرمال‌شدهٔ `0..1` و برنامه‌ریزی پاسخ ربات در دور فعلی */
export function evaluateDuelBotRoundPlan(
  input: DuelBotRoundInput,
  rng: () => number = Math.random,
): DuelBotRoundPlan {
  const meta = getDuelBotMeta(input.persona);
  const deficit = input.humanWins - input.botWins;

  // ۱. ملاحظهٔ عقب‌ماندگی امتیاز (Sigmoid): وقتی ربات عقب می‌افتد تمرکزش بالا می‌رود
  const scoreDeficitUrgency01 = sigmoid01(inverseLerp01(deficit, -3, 3), 6, 0.45);

  // ۲. ملاحظهٔ پیچیدگی سؤال (گرامر و طول گزینه‌ها)
  const avgOptLen =
    input.q.options.reduce((acc, s) => acc + s.length, 0) / Math.max(1, input.q.options.length);
  const rawComplexity = (input.q.category === "grammar" ? 0.35 : 0.1) + inverseLerp01(avgOptLen, 4, 28) * 0.65;
  const questionComplexity01 = clamp01(rawComplexity);

  // ۳. ملاحظهٔ فشار کمبوی بازیکن انسان (Smoothstep)
  const streakPressure01 = clamp01(0.45 + smoothstep01(inverseLerp01(input.humanStreak, 0, 3)) * 0.55);

  // ۴. ملاحظهٔ اوج مسابقه در دورهای پایانی (Quadratic)
  const roundClimax01 = clamp01(0.45 + quadratic01(inverseLerp01(input.roundNum, 1, Math.max(2, input.totalRounds))) * 0.55);

  const focusUtility01 = evaluateConsiderations([
    scoreDeficitUrgency01,
    1 - questionComplexity01 * 0.35,
    streakPressure01,
    roundClimax01,
  ]);

  const adaptiveShift =
    input.persona === "adaptive" ? (scoreDeficitUrgency01 - 0.5) * 0.24 : (focusUtility01 - 0.5) * 0.12;
  const effectiveAccuracy01 = clamp01(meta.baseAccuracy + adaptiveShift - questionComplexity01 * 0.08);
  const willBeCorrect = rng() < effectiveAccuracy01;

  // زمان واکنش: تمرکز بالاتر = تصمیم‌گیری سریع‌تر، پیچیدگی بالاتر = مکث بیشتر
  const speedFactor01 = clamp01(0.25 + (1 - focusUtility01) * 0.45 + questionComplexity01 * 0.3 + (rng() - 0.5) * 0.2);
  const reactionDelayMs = Math.round(
    meta.minDelayMs + speedFactor01 * (meta.maxDelayMs - meta.minDelayMs),
  );

  const correctDisplayIdx = Math.max(0, input.botOrder.indexOf(input.q.answer));
  let pickedDisplayIdx = correctDisplayIdx;
  if (!willBeCorrect) {
    const wrongDisplayIdxs = input.botOrder
      .map((orig, dIdx) => ({ orig, dIdx }))
      .filter((x) => x.orig !== input.q.answer);
    const chosenWrong = wrongDisplayIdxs[Math.floor(rng() * wrongDisplayIdxs.length)];
    if (chosenWrong) pickedDisplayIdx = chosenWrong.dIdx;
  }

  let statusLabelFa = "در حال تحلیل گزینه‌ها…";
  if (deficit >= 2) statusLabelFa = "تمرکز ویژهٔ ربات تطبیقی برای جبران عقب‌ماندگی!";
  else if (input.roundNum >= input.totalRounds - 1) statusLabelFa = "هوشیاری حداکثری در دور حساس پایانی!";
  else if (input.q.category === "grammar") statusLabelFa = "تحلیل ساختار گرامری جمله…";

  return {
    pickedDisplayIdx,
    pickedOriginalIdx: input.botOrder[pickedDisplayIdx] ?? input.q.answer,
    willBeCorrect,
    reactionDelayMs,
    effectiveAccuracy01,
    focusUtility01,
    statusLabelFa,
    considerations: {
      scoreDeficitUrgency01,
      questionComplexity01,
      streakPressure01,
      roundClimax01,
    },
  };
}
