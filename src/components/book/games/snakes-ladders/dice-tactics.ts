/**
 * dice-tactics — منطق خالص تجربهٔ «تاس طلایی» (فاز ۲.۲ نقشهٔ راه مار و پله):
 * - سیاست زمان‌بندی شفاف (۵ ثانیه در چندنفره، انتخاب دستی بدون سوختن خودکار در تک‌نفره)
 * - نگاشت میانبرهای صفحه‌کلید (`1`/`2`/`3` و `Space`/`Enter`)
 * - خلاصهٔ تاکتیکی ریسک و پاداش هر بازهٔ تاس بر اساس موقعیت واقعی بازیکن روی تخته.
 */

import { faNum } from "../shared";
import { computeLandingPreviews } from "./tactical-engine";
import type { BoardDefinition, DiceChoiceMode, Mode, PlayerInventory } from "./types";

/** مهلت انتخاب تاس طلایی در حالت چندنفره (روی یک دستگاه) به میلی‌ثانیه */
export const LOADED_DICE_HOTSEAT_MS = 5000;

export type DiceRiskTone = "goal" | "good" | "caution" | "danger" | "neutral";

export interface DiceModeOptionSummary {
  mode: DiceChoiceMode;
  label: string;
  shortLabel: string;
  shortcut: string;
  riskSummary: string;
  tone: DiceRiskTone;
  consumesCharge: boolean;
}

/** در حالت چندنفره ۵ ثانیه فرصت مرئی دارد؛ در حالت تک‌نفره (ربات) انتخاب دستی بدون تایمر است */
export function getLoadedDiceTimeoutMs(mode: Mode): number | null {
  return mode === "hotseat" ? LOADED_DICE_HOTSEAT_MS : null;
}

/** نگاشت کلیدهای صفحه‌کلید هنگام `awaitingDiceChoice` به نوع تاس */
export function resolveDiceChoiceShortcut(key: string): DiceChoiceMode | null {
  if (key === "1" || key === "۱" || key === "١") return "low";
  if (key === "2" || key === "۲" || key === "٢" || key === " " || key === "Spacebar" || key === "Enter") {
    return "standard";
  }
  if (key === "3" || key === "۳" || key === "٣") return "high";
  return null;
}

/** خلاصهٔ کوتاه و شفاف ریسک/شانس یک بازهٔ تاس روی خانهٔ فعلی بازیکن */
export function summarizeDiceModeRisk(
  pos: number,
  board: Pick<BoardDefinition, "snakes" | "ladders" | "specials">,
  inventory: PlayerInventory,
  mode: DiceChoiceMode,
): { summary: string; tone: DiceRiskTone } {
  const previews = computeLandingPreviews(pos, board, inventory, mode);
  if (previews.length === 0) return { summary: "پایان مسیر", tone: "goal" };

  const goals = previews.filter((p) => p.outcome === "goal").length;
  const ladders = previews.filter((p) => p.outcome === "ladder").length;
  const snakes = previews.filter((p) => p.outcome === "snake").length;
  const blocked = previews.filter((p) => p.outcome === "shield-block").length;
  const specials = previews.filter((p) => p.outcome === "special").length;

  if (goals === previews.length) {
    return { summary: "پیروزی تضمینی!", tone: "goal" };
  }
  if (goals > 0) {
    return snakes === 0
      ? { summary: `شانس پیروزی (${faNum(goals)} حالت)، بدون مار`, tone: "goal" }
      : { summary: `شانس پیروزی، ${faNum(snakes)} مار`, tone: "caution" };
  }
  if (ladders > 0 && snakes === 0) {
    return { summary: "شانس پله، بدون مار", tone: "good" };
  }
  if (ladders > 0 && snakes > 0) {
    return { summary: `${faNum(ladders)} پله · ${faNum(snakes)} مار`, tone: "caution" };
  }
  if (snakes > 0) {
    return { summary: `${faNum(snakes)} مار در مسیر`, tone: "danger" };
  }
  if (blocked > 0) {
    return { summary: "سپر جلوی مار را می‌گیرد", tone: "good" };
  }
  if (specials > 0) {
    return { summary: "شانس خانهٔ ویژه، بدون مار", tone: "good" };
  }
  return { summary: "مسیر ایمن و بدون مار", tone: "neutral" };
}

const BASE_META: ReadonlyArray<{
  mode: DiceChoiceMode;
  label: string;
  shortLabel: string;
  shortcut: string;
  consumesCharge: boolean;
}> = [
  { mode: "low", label: "کم (۱–۳)", shortLabel: "کم ۱–۳", shortcut: "۱", consumesCharge: true },
  { mode: "standard", label: "عادی (۱–۶)", shortLabel: "عادی ۱–۶", shortcut: "۲", consumesCharge: false },
  { mode: "high", label: "بلند (۴–۶)", shortLabel: "بلند ۴–۶", shortcut: "۳", consumesCharge: true },
];

/** تولید فهرست کامل گزینه‌های تاس طلایی همراه با خلاصهٔ ریسک هر بازه */
export function buildAllDiceModeOptions(
  pos: number,
  board: Pick<BoardDefinition, "snakes" | "ladders" | "specials">,
  inventory: PlayerInventory,
): DiceModeOptionSummary[] {
  return BASE_META.map((meta) => {
    const { summary, tone } = summarizeDiceModeRisk(pos, board, inventory, meta.mode);
    return {
      ...meta,
      riskSummary: summary,
      tone,
    };
  });
}
