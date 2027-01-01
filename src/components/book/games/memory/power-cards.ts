/**
 * power-cards.ts — موتور نواحی کارتی (`Zones`)، بر زدن منصفانه (`Fisher-Yates`) با `Auto-Reshuffle`
 * و مفسر افکت داده‌محور (`Effects as Data + Atomic Resolution`) برای بازی «تطبیق حافظه» (`Phase 2 Card-Game`).
 * بر پایهٔ اسکیل `.agents/skills/card-game` (`SKILL.md` و `references/effect-resolution.md`).
 */

import { GRID_COLS, type CardItem } from "./engine";

export type CardZoneId = "deck" | "hand" | "discard";
export type PowerCardId = "eagle-eye" | "chrono-freeze" | "synapse-link" | "double-recall";

export type TacticalEffectOp =
  | { op: "peek_row"; durationMs: number }
  | { op: "freeze_timer"; seconds: number }
  | { op: "grant_combo_shield"; stacks: number }
  | { op: "highlight_pair"; durationMs: number }
  | { op: "refund_moves"; amount: number }
  | { op: "draw_card"; amount: number };

export interface PowerCardSpec {
  id: PowerCardId; titleFa: string; descFa: string; badge: string; cost: number; effects: readonly TacticalEffectOp[];
}

export interface PowerCardInstance {
  uid: string; cardId: PowerCardId;
}

export interface PowerZonesState {
  deck: PowerCardInstance[];
  hand: PowerCardInstance[];
  discard: PowerCardInstance[];
  energy: number;
  maxEnergy: number;
}

export interface PowerEffectResolution {
  peekedCardIds: number[];
  peekDurationMs: number;
  hintPairCardIds: number[];
  hintDurationMs: number;
  freezeSecondsDelta: number;
  comboShieldDelta: number;
  movesRefundDelta: number;
}

export const MAX_HAND_SIZE = 2;
export const MAX_TACTICAL_ENERGY = 4;
export const INITIAL_TACTICAL_ENERGY = 2;

export const POWER_CARD_SPECS: Record<PowerCardId, PowerCardSpec> = {
  "eagle-eye": {
    id: "eagle-eye", titleFa: "چشم عقاب", badge: "🦅", cost: 2,
    descFa: "افشای یک ردیف از کارت‌های بسته به مدت ۱.۸ ثانیه بدون ثبت حرکت",
    effects: [{ op: "peek_row", durationMs: 1800 }],
  },
  "chrono-freeze": {
    id: "chrono-freeze", titleFa: "انجماد زمان", badge: "❄️", cost: 1,
    descFa: "توقف تایمر به مدت ۸ ثانیه + ۱ سپر محافظ کمبو در برابر خطا",
    effects: [{ op: "freeze_timer", seconds: 8 }, { op: "grant_combo_shield", stacks: 1 }],
  },
  "synapse-link": {
    id: "synapse-link", titleFa: "پیوند سیناپسی", badge: "🔗", cost: 2,
    descFa: "هایلایت طلایی یک جفت واژه و معنی متناظر به مدت ۲.۴ ثانیه",
    effects: [{ op: "highlight_pair", durationMs: 2400 }],
  },
  "double-recall": {
    id: "double-recall", titleFa: "بازخوانی مضاعف", badge: "⚡", cost: 1,
    descFa: "کسر ۱ حرکت از شمارندهٔ حرکات + کشیدن ۱ کارت قدرت جدید",
    effects: [{ op: "refund_moves", amount: 1 }, { op: "draw_card", amount: 1 }],
  },
};

const STARTER_DECK_IDS: readonly PowerCardId[] = [
  "eagle-eye", "chrono-freeze", "synapse-link", "double-recall", "eagle-eye", "chrono-freeze",
];

/** بر زدن منصفانهٔ Fisher-Yates در بازهٔ `0..i` شامل هر دو انتها (`references/effect-resolution.md` §6) */
export function shuffleFair<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i]!;
    out[i] = out[j]!;
    out[j] = tmp;
  }
  return out;
}

/** بررسی قانون تک‌ناحیه‌ای بودن کارت‌ها (`Exactly One Zone Invariant`) */
export function validateZoneInvariant(state: PowerZonesState): boolean {
  const seen = new Set<string>();
  for (const c of [...state.deck, ...state.hand, ...state.discard]) {
    if (seen.has(c.uid)) return false;
    seen.add(c.uid);
  }
  return state.hand.length <= MAX_HAND_SIZE && state.energy >= 0 && state.energy <= state.maxEnergy;
}

/** کشیدن کارت از `deck` به `hand` با بر زدن خودکار `discard` در صورت خالی شدن (`Pattern 1`) */
export function drawPowerCardsWithReshuffle(
  state: PowerZonesState,
  count: number,
  rng: () => number = Math.random,
): PowerZonesState {
  let deck = [...state.deck], discard = [...state.discard];
  const hand = [...state.hand];
  for (let i = 0; i < count; i++) {
    if (hand.length >= MAX_HAND_SIZE) break;
    if (deck.length === 0) {
      if (discard.length === 0) break;
      deck = shuffleFair(discard, rng);
      discard = [];
    }
    const popped = deck.pop();
    if (popped) hand.push(popped);
  }
  return { ...state, deck, hand, discard };
}

/** ساخت وضعیت اولیهٔ نواحی کارتی در شروع هر دست */
export function createInitialPowerState(rng: () => number = Math.random): PowerZonesState {
  const rawDeck = STARTER_DECK_IDS.map((cardId, idx) => ({ uid: `pwr-${idx + 1}-${cardId}`, cardId }));
  return drawPowerCardsWithReshuffle(
    { deck: shuffleFair(rawDeck, rng), hand: [], discard: [], energy: INITIAL_TACTICAL_ENERGY, maxEnergy: MAX_TACTICAL_ENERGY },
    MAX_HAND_SIZE,
    rng,
  );
}

/** اجرای اتمیک کارت قدرت: اعتبارسنجی هزینه و هدف ← پرداخت ← انتقال ناحیه ← اجرای صف FIFO افکت‌ها (`Pattern 2`) */
export function playPowerCardAtomic(
  state: PowerZonesState,
  handIndex: number,
  cards: readonly CardItem[],
  matchedIds: ReadonlySet<number>,
  rng: () => number = Math.random,
): { ok: boolean; state: PowerZonesState; spec?: PowerCardSpec; resolution?: PowerEffectResolution; reasonFa: string } {
  const inst = state.hand[handIndex];
  if (!inst) return { ok: false, state, reasonFa: "کارتی در این جایگاه دست وجود ندارد" };
  const spec = POWER_CARD_SPECS[inst.cardId];
  if (state.energy < spec.cost) return { ok: false, state, reasonFa: `انرژی کافی نداری (نیاز به ${spec.cost}⚡)` };
  const unmatched = cards.filter((c) => !matchedIds.has(c.id));
  if ((spec.id === "eagle-eye" || spec.id === "synapse-link") && unmatched.length < 2) {
    return { ok: false, state, reasonFa: "کارت بسته‌ای برای اعمال این افکت باقی نمانده است" };
  }

  let nextState: PowerZonesState = {
    ...state,
    energy: state.energy - spec.cost,
    hand: state.hand.filter((_, idx) => idx !== handIndex),
    discard: [...state.discard, inst],
  };

  const resolution: PowerEffectResolution = {
    peekedCardIds: [], peekDurationMs: 0, hintPairCardIds: [], hintDurationMs: 0,
    freezeSecondsDelta: 0, comboShieldDelta: 0, movesRefundDelta: 0,
  };

  for (const fx of spec.effects) {
    if (fx.op === "peek_row") {
      const rowMap = new Map<number, number[]>();
      cards.forEach((c, idx) => {
        if (!matchedIds.has(c.id)) {
          const row = Math.floor(idx / GRID_COLS);
          rowMap.set(row, [...(rowMap.get(row) ?? []), c.id]);
        }
      });
      resolution.peekedCardIds = [...rowMap.values()].sort((a, b) => b.length - a.length)[0] ?? [];
      resolution.peekDurationMs = fx.durationMs;
    } else if (fx.op === "highlight_pair") {
      const target = unmatched[Math.floor(rng() * unmatched.length)];
      if (target) {
        resolution.hintPairCardIds = unmatched.filter((c) => c.word === target.word).map((c) => c.id);
        resolution.hintDurationMs = fx.durationMs;
      }
    } else if (fx.op === "freeze_timer") resolution.freezeSecondsDelta += fx.seconds;
    else if (fx.op === "grant_combo_shield") resolution.comboShieldDelta += fx.stacks;
    else if (fx.op === "refund_moves") resolution.movesRefundDelta += fx.amount;
    else if (fx.op === "draw_card") nextState = drawPowerCardsWithReshuffle(nextState, fx.amount, rng);
  }

  return { ok: true, state: nextState, spec, resolution, reasonFa: `${spec.badge} کارت «${spec.titleFa}» فعال شد!` };
}
