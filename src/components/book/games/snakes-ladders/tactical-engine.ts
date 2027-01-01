/**
 * موتور تاکتیکی خانه‌های ویژه، حل فرود مهره و پیش‌نمایش مقصد — فاز ۲ نقشهٔ راه جامع مار و پله.
 * پیاده‌سازی الگوهای اسکیل‌های `roguelike`، `card-game` و `puzzle` (آبشار پرش، سپر ضد مار و تاس طلایی).
 */

import type { BoardDefinition, DiceChoiceMode, PlayerInventory, SpecialTileKind } from "./types";

/** گام میانی یا نهایی در زنجیرهٔ فرود مهره */
export interface LandingResolution {
  rawTile: number;
  finalTile: number;
  boostedTile: number | null;
  specialTriggered: SpecialTileKind | null;
  ladderTo: number | null;
  snakeTo: number | null;
  shieldBlockedSnake: boolean;
  nextInventory: PlayerInventory;
  netTileDelta: number;
}

export type PreviewOutcome = "goal" | "ladder" | "snake" | "shield-block" | "special" | "normal";

/** ساختار پیش‌نمایش هر عدد تاس روی تخته (`Landing Ghost Preview`) */
export interface LandingPreview {
  dice: number;
  rawTile: number;
  finalTile: number;
  outcome: PreviewOutcome;
  specialKind: SpecialTileKind | null;
  netTileDelta: number;
}

export function createInitialInventory(): PlayerInventory {
  return { shields: 0, loadedDice: 0, stars: 0 };
}

export function getDiceRangeForMode(mode: DiceChoiceMode): readonly number[] {
  if (mode === "low") return [1, 2, 3];
  if (mode === "high") return [4, 5, 6];
  return [1, 2, 3, 4, 5, 6];
}

export function rollDiceForMode(
  mode: DiceChoiceMode = "standard",
  rng: () => number = Math.random,
): number {
  const range = getDiceRangeForMode(mode);
  const idx = Math.min(range.length - 1, Math.max(0, Math.floor(rng() * range.length)));
  return range[idx]!;
}

function applyPassiveSpecial(kind: SpecialTileKind, inv: PlayerInventory): PlayerInventory {
  if (kind === "shield") return { ...inv, shields: Math.min(2, inv.shields + 1) };
  if (kind === "loaded-dice") return { ...inv, loadedDice: Math.min(2, inv.loadedDice + 1) };
  if (kind === "star") return { ...inv, stars: inv.stars + 1 };
  return inv;
}

/**
 * حل خالص و قطعی فرود مهره روی خانهٔ `rawTile` (`1..100`):
 * ۱) بررسی خانهٔ ویژه (در صورت `boost`، پرش `+3` خانه)
 * ۲) بررسی صعود از پله (شامل آبشار دو مرحله‌ای `Boost → Ladder`)
 * ۳) بررسی برخورد با سر مار (مصرف خودکار سپر در صورت وجود؛ وگرنه سقوط به دم مار)
 */
export function resolveLanding(
  rawTile: number,
  board: Pick<BoardDefinition, "snakes" | "ladders" | "specials">,
  inventory: PlayerInventory,
): LandingResolution {
  const clampedRaw = Math.min(100, Math.max(1, rawTile));
  let currentTile = clampedRaw;
  let nextInventory: PlayerInventory = { ...inventory };
  let boostedTile: number | null = null;
  let specialTriggered: SpecialTileKind | null = board.specials[currentTile] ?? null;
  let ladderTo: number | null = null;
  let snakeTo: number | null = null;
  let shieldBlockedSnake = false;

  if (specialTriggered === "boost") {
    currentTile = Math.min(100, currentTile + 3);
    boostedTile = currentTile;
  } else if (specialTriggered) {
    nextInventory = applyPassiveSpecial(specialTriggered, nextInventory);
  }

  const ladderDest = board.ladders[currentTile];
  const snakeDest = board.snakes[currentTile];

  if (ladderDest !== undefined) {
    ladderTo = ladderDest;
    currentTile = ladderDest;
  } else if (snakeDest !== undefined) {
    if (nextInventory.shields > 0) {
      nextInventory = { ...nextInventory, shields: nextInventory.shields - 1 };
      shieldBlockedSnake = true;
    } else {
      snakeTo = snakeDest;
      currentTile = snakeDest;
    }
  }

  if (currentTile !== clampedRaw) {
    const secondarySpecial = board.specials[currentTile];
    if (secondarySpecial && secondarySpecial !== "boost") {
      nextInventory = applyPassiveSpecial(secondarySpecial, nextInventory);
      if (!specialTriggered) specialTriggered = secondarySpecial;
    }
  }

  return {
    rawTile: clampedRaw,
    finalTile: currentTile,
    boostedTile,
    specialTriggered,
    ladderTo,
    snakeTo,
    shieldBlockedSnake,
    nextInventory,
    netTileDelta: currentTile - clampedRaw,
  };
}

/** محاسبهٔ پیش‌نمایش خانه‌های مقصد (`Landing Ghost Preview`) برای بازهٔ تاس انتخابی */
export function computeLandingPreviews(
  pos: number,
  board: Pick<BoardDefinition, "snakes" | "ladders" | "specials">,
  inventory: PlayerInventory,
  mode: DiceChoiceMode = "standard",
): LandingPreview[] {
  if (pos >= 100) return [];
  return getDiceRangeForMode(mode).map((dice) => {
    const rawTile = Math.min(100, pos + dice);
    const res = resolveLanding(rawTile, board, inventory);
    const outcome: PreviewOutcome =
      res.finalTile === 100
        ? "goal"
        : res.ladderTo !== null
          ? "ladder"
          : res.shieldBlockedSnake
            ? "shield-block"
            : res.snakeTo !== null
              ? "snake"
              : res.specialTriggered !== null
                ? "special"
                : "normal";
    return {
      dice,
      rawTile,
      finalTile: res.finalTile,
      outcome,
      specialKind: res.specialTriggered,
      netTileDelta: res.netTileDelta,
    };
  });
}
