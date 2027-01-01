/**
 * هوش مصنوعی ربات و ارزیاب چندملاحظه‌ای Utility AI برای «مار و پله واژگانی» — ارتقای فاز ۱ (Utility AI v2).
 * پیاده‌سازی ۵ ملاحظهٔ نرمال‌شدهٔ `0..1`، ضریب جبران Dave Mark و هیسترزیس از اسکیل `ai-behavior-trees-utility-ai`.
 */

import {
  clamp01, evaluateConsiderations, inverseLerp01, inverseQuadratic01,
  selectBestWithHysteresis, sigmoid01, smoothstep01,
} from "../kit/utility-ai";
import { faNum } from "../shared";
import { readVsBotStats, recordVsBotSessionResult, resetVsBotSession } from "./bot-stats";
import { getDiceRangeForMode, resolveLanding } from "./tactical-engine";
import {
  ADAPTIVE_MIN_ROUNDS, BOT_DELAY, BOT_SKILL, BOT_SKILL_MAX, BOT_SKILL_MIN,
  type BoardDefinition, type BotPersona, type DiceChoiceMode, type PlayerInventory,
} from "./types";

export { readVsBotStats, recordVsBotSessionResult, resetVsBotSession };

export interface BotPersonaMeta {
  id: BotPersona; title: string; subtitle: string; badge: string; baseSkill: number; thinkDelayMs: number;
}

export interface DiceUtilityMetrics {
  expectedScore: number;
  utilityScore01: number;
  snakeHits: number;
  ladderHits: number;
  considerations: {
    progress01: number;
    safetyFromSnakes01: number;
    ladderOpportunity01: number;
    urgencyVsLeader01: number;
    itemValue01: number;
  };
}

export interface BotDecisionTelemetry {
  chosenMode: DiceChoiceMode;
  utilityScore01: number;
  reasonFa: string;
  snakeHits: number;
  ladderHits: number;
}

export const BOT_PERSONAS: ReadonlyArray<BotPersonaMeta> = [
  { id: "steady", title: "دانش‌آموز کوشا", subtitle: "دقت متعادل (۵۵٪) · محتاط در برابر مارها", badge: "محتاط", baseSkill: 0.55, thinkDelayMs: BOT_DELAY },
  { id: "aggressive", title: "قهرمان سرعت", subtitle: "دقت بالا (۶۸٪) · علاقه‌مند به تاس بلند و ریسک", badge: "تهاجمی", baseSkill: 0.68, thinkDelayMs: 560 },
  { id: "adaptive", title: "استاد تطبیقی", subtitle: "تنظیم هوشمند دقت + انتخاب بهینهٔ تاس با Utility AI", badge: "هوشمند", baseSkill: BOT_SKILL, thinkDelayMs: 750 },
];

const clampBotSkill = (s: number) => Math.min(BOT_SKILL_MAX, Math.max(BOT_SKILL_MIN, s));

export function computeAdaptiveBotSkill(bookId: string): number {
  const scoped = readVsBotStats(bookId);
  const scopedRounds = scoped.wins + scoped.losses;
  if (scopedRounds >= ADAPTIVE_MIN_ROUNDS) {
    return clampBotSkill(BOT_SKILL + (scoped.wins / scopedRounds - 0.5) * 0.6);
  }
  const fallback = bookId && bookId !== "default" ? readVsBotStats("default") : { wins: 0, losses: 0 };
  const fallbackRounds = fallback.wins + fallback.losses;
  if (fallbackRounds >= ADAPTIVE_MIN_ROUNDS) {
    return clampBotSkill(BOT_SKILL + (fallback.wins / fallbackRounds - 0.5) * 0.6);
  }
  return BOT_SKILL;
}

export function getBotSkillForPersona(persona: BotPersona, bookId: string): number {
  if (persona === "adaptive") return computeAdaptiveBotSkill(bookId);
  return BOT_PERSONAS.find((p) => p.id === persona)?.baseSkill ?? BOT_SKILL;
}

export function getBotDelayForPersona(persona: BotPersona): number {
  return BOT_PERSONAS.find((p) => p.id === persona)?.thinkDelayMs ?? BOT_DELAY;
}

/** محاسبهٔ ۵ ملاحظهٔ نرمال‌شدهٔ `0..1` و امتیاز مطلوبیت یک حالت تاس از موقعیت فعلی */
export function evaluateDiceModeUtility(
  pos: number,
  board: Pick<BoardDefinition, "snakes" | "ladders" | "specials">,
  inventory: PlayerInventory,
  mode: DiceChoiceMode,
  persona: BotPersona = "adaptive",
  leaderPos: number = pos,
): DiceUtilityMetrics {
  const range = getDiceRangeForMode(mode);
  const snakePenaltyWeight = persona === "steady" ? 1.35 : persona === "aggressive" ? 0.55 : 1.0;
  let sumDelta = 0, snakeHits = 0, snakeDropSum = 0, ladderHits = 0, ladderGainSum = 0, itemBonusSum = 0, winHits = 0;

  for (const d of range) {
    const raw = Math.min(100, pos + d);
    const res = resolveLanding(raw, board, inventory);
    sumDelta += res.finalTile - pos;
    if (res.finalTile === 100) winHits += 1;
    if (res.ladderTo !== null) { ladderHits += 1; ladderGainSum += Math.max(4, res.finalTile - raw); }
    if (res.snakeTo !== null) { snakeHits += 1; snakeDropSum += Math.max(6, raw - res.finalTile); }
    if (res.specialTriggered === "shield") itemBonusSum += inventory.shields === 0 ? 1.0 : 0.35;
    else if (res.specialTriggered === "loaded-dice") itemBonusSum += 0.85;
    else if (res.specialTriggered === "star") itemBonusSum += 0.95;
    else if (res.specialTriggered === "boost") itemBonusSum += 0.75;
  }

  const winRate = winHits / range.length;
  const progress01 = clamp01(inverseLerp01(sumDelta / range.length + winRate * 36, -25, 40));
  const snakeRiskNorm = clamp01(((snakeHits / range.length) * 0.65 + (snakeDropSum / (range.length * 35)) * 0.35) * snakePenaltyWeight);
  const safetyFromSnakes01 = clamp01(1 - inverseQuadratic01(snakeRiskNorm) * 0.88);
  const ladderOpportunity01 = clamp01(0.42 + smoothstep01((ladderHits / range.length) * 0.7 + ladderGainSum / (range.length * 40)) * 0.58);
  const urgencyFactor = sigmoid01(inverseLerp01(Math.max(0, leaderPos - pos), 0, 35), 6, 0.45);
  const modePaceBias = mode === "high" ? Math.max(urgencyFactor, winRate) : mode === "low" ? Math.max(1 - urgencyFactor * 0.35, winRate) : 0.65;
  const urgencyVsLeader01 = clamp01(0.5 + modePaceBias * 0.5);
  const itemValue01 = clamp01(0.55 + (itemBonusSum / range.length) * 0.45);
  const utilityScore01 = evaluateConsiderations([progress01, safetyFromSnakes01, ladderOpportunity01, urgencyVsLeader01, itemValue01]);

  return {
    expectedScore: Math.round(utilityScore01 * 1000) / 10,
    utilityScore01,
    snakeHits,
    ladderHits,
    considerations: { progress01, safetyFromSnakes01, ladderOpportunity01, urgencyVsLeader01, itemValue01 },
  };
}

/** ارزیابی کامل تصمیم تاکتیکی ربات همراه با دلیل فارسی تصمیم (`reasonFa`) */
export function evaluateBotDiceDecision(
  pos: number,
  board: Pick<BoardDefinition, "snakes" | "ladders" | "specials">,
  inventory: PlayerInventory,
  persona: BotPersona = "adaptive",
  leaderPos: number = pos,
  previousMode: DiceChoiceMode = "standard",
): BotDecisionTelemetry {
  const stdEval = evaluateDiceModeUtility(pos, board, inventory, "standard", persona, leaderPos);
  if (inventory.loadedDice <= 0) {
    return { chosenMode: "standard", utilityScore01: stdEval.utilityScore01, reasonFa: "پرتاب تاس عادی (۱..۶)", snakeHits: stdEval.snakeHits, ladderHits: stdEval.ladderHits };
  }
  const lowEval = evaluateDiceModeUtility(pos, board, inventory, "low", persona, leaderPos);
  const highEval = evaluateDiceModeUtility(pos, board, inventory, "high", persona, leaderPos);
  const picked = selectBestWithHysteresis<DiceChoiceMode>(
    [
      { id: "standard", score: stdEval.utilityScore01 + (persona === "steady" ? 0.04 : 0.02) },
      { id: "low", score: lowEval.utilityScore01 },
      { id: "high", score: highEval.utilityScore01 + (persona === "aggressive" ? 0.05 : 0) },
    ],
    previousMode,
    0.015,
  );
  const chosenEval = picked.id === "low" ? lowEval : picked.id === "high" ? highEval : stdEval;
  let reasonFa = "حفظ شارژ تاس طلایی برای موقعیت حساس‌تر";
  if (picked.id === "low") {
    reasonFa = highEval.snakeHits > lowEval.snakeHits ? `تاس دقیق (۱..۳): پرهیز از ${faNum(highEval.snakeHits)} مار پیش‌رو` : "تاس دقیق (۱..۳): شکار نردبان نزدیک";
  } else if (picked.id === "high") {
    reasonFa = leaderPos - pos >= 18 ? "تاس بلند (۴..۶): جبران فاصله با پیشتاز" : highEval.ladderHits > 0 ? "تاس بلند (۴..۶): جهش به سمت نردبان" : "تاس بلند (۴..۶): پیشروی پرشتاب";
  }
  return { chosenMode: picked.id, utilityScore01: chosenEval.utilityScore01, reasonFa, snakeHits: chosenEval.snakeHits, ladderHits: chosenEval.ladderHits };
}

export function chooseBotDiceMode(
  pos: number,
  board: Pick<BoardDefinition, "snakes" | "ladders" | "specials">,
  inventory: PlayerInventory,
  persona: BotPersona = "adaptive",
  leaderPos: number = pos,
): DiceChoiceMode {
  return evaluateBotDiceDecision(pos, board, inventory, persona, leaderPos).chosenMode;
}
