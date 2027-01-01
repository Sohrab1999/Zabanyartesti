/**
 * ماژول ذخیرهٔ خودکار و بازیابی دور در حال اجرا (`Autosave v2` در `localStorage` با TTL ۲۴ساعته).
 * ارتقای فاز ۱ نسل دوم: ماندگاری پس از بستن تب، حفظ دقیق `seed` بورد روزانه و اعتبارسنجی سخت‌گیرانهٔ اسکیما.
 */

import type { QuizQuestionSeed } from "@/data/types";
import { faNum } from "../shared";
import { createInitialInventory } from "./tactical-engine";
import {
  ALL_LESSON,
  type BoardId,
  type BotPersona,
  type CatKey,
  type Journey,
  type MatchMistake,
  type Mode,
  type Player,
  type PlayerInventory,
  type PStats,
} from "./types";

export const AUTOSAVE_SCHEMA_VERSION = 2 as const;
export const AUTOSAVE_TTL_MS = 24 * 60 * 60 * 1000;

const VALID_BOARDS = new Set<BoardId>(["classic", "blitz", "tactical", "dragon", "daily-seeded"]);
const VALID_MODES = new Set<Mode>(["hotseat", "bot"]);
const VALID_PERSONAS = new Set<BotPersona>(["steady", "aggressive", "adaptive"]);
const VALID_CATS = new Set<CatKey>(["all", "vocabulary", "grammar"]);

export interface SnakesSavedSession {
  version: typeof AUTOSAVE_SCHEMA_VERSION;
  savedAt: number;
  boardId: BoardId;
  seed?: number;
  mode: Mode;
  botPersona: BotPersona;
  count: number;
  lesson: number;
  cat: CatKey;
  players: Player[];
  positions: number[];
  stats: PStats[];
  jumps: Journey[];
  inventories: PlayerInventory[];
  cur: number;
  qNum: number;
  secs: number;
  rolls: number;
  mistakes?: MatchMistake[];
}

export function getAutosaveKey(bookId: string): string {
  return `visionone:snakes:session:${bookId || "default"}`;
}

function getLegacySessionKey(bookId: string): string {
  return `visionone:snakes-ladders:autosave:${bookId || "default"}`;
}

/** فیلتر یکپارچهٔ مخزن سؤالات برای شروع جدید و بازیابی نشست (منبع حقیقت واحد) */
export function filterSnakesPool(
  seedList: readonly QuizQuestionSeed[],
  lesson: number,
  cat: CatKey,
): QuizQuestionSeed[] {
  return seedList.filter(
    (s) => (lesson === ALL_LESSON || s.lesson === lesson) && (cat === "all" || s.category === cat),
  );
}

/** اعتبارسنجی خالص ساختار و انقضای زمانی اسنپ‌شات ذخیره‌شده */
export function isValidSnakesSession(raw: unknown, now: number = Date.now()): raw is SnakesSavedSession {
  if (!raw || typeof raw !== "object") return false;
  const obj = raw as Partial<SnakesSavedSession>;
  if (obj.version !== AUTOSAVE_SCHEMA_VERSION) return false;
  if (typeof obj.savedAt !== "number" || !Number.isFinite(obj.savedAt) || obj.savedAt <= 0) return false;
  if (now - obj.savedAt > AUTOSAVE_TTL_MS) return false;
  if (!obj.boardId || !VALID_BOARDS.has(obj.boardId)) return false;
  if (obj.seed !== undefined && (typeof obj.seed !== "number" || !Number.isFinite(obj.seed))) return false;
  if (!obj.mode || !VALID_MODES.has(obj.mode)) return false;
  if (!obj.botPersona || !VALID_PERSONAS.has(obj.botPersona)) return false;
  if (!obj.cat || !VALID_CATS.has(obj.cat)) return false;
  if (typeof obj.lesson !== "number" || !Number.isFinite(obj.lesson)) return false;
  if (typeof obj.count !== "number" || obj.count < 2 || obj.count > 4) return false;
  if (!Array.isArray(obj.players) || obj.players.length < 2 || obj.players.length > 4) return false;
  if (!Array.isArray(obj.positions) || obj.positions.length !== obj.players.length) return false;
  if (!Array.isArray(obj.stats) || obj.stats.length !== obj.players.length) return false;
  if (!Array.isArray(obj.jumps) || obj.jumps.length !== obj.players.length) return false;
  if (!Array.isArray(obj.inventories) || obj.inventories.length !== obj.players.length) return false;
  if (typeof obj.cur !== "number" || obj.cur < 0 || obj.cur >= obj.players.length) return false;
  return !obj.positions.some((p) => typeof p !== "number" || p < 0 || p >= 100);
}

export function saveSnakesSession(bookId: string, session: SnakesSavedSession): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(getAutosaveKey(bookId), JSON.stringify(session));
  } catch { /* localStorage غیرفعال یا پر است */ }
}

export function loadSnakesSession(bookId: string, now: number = Date.now()): SnakesSavedSession | null {
  if (typeof window === "undefined") return null;
  const key = getAutosaveKey(bookId);
  try {
    const text = window.localStorage.getItem(key);
    if (!text) return null;
    const parsed: unknown = JSON.parse(text);
    if (isValidSnakesSession(parsed, now)) return parsed;
    window.localStorage.removeItem(key);
    return null;
  } catch {
    try { window.localStorage.removeItem(key); } catch { /* ignore */ }
    return null;
  }
}

export function clearSnakesSession(bookId: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(getAutosaveKey(bookId));
    window.sessionStorage.removeItem(getLegacySessionKey(bookId));
  } catch { /* ignore */ }
}

/** ساخت آرایهٔ بازیکنان و وضعیت‌های اولیهٔ دور جدید */
export function buildInitialMatchData(
  mode: Mode,
  count: number,
  names: string[],
  botPersona: BotPersona,
) {
  const players: Player[] =
    mode === "bot"
      ? [
          { name: names[0]?.trim() || "تو", isBot: false, ci: 0 },
          { name: "ربات", isBot: true, ci: 1, persona: botPersona },
        ]
      : Array.from({ length: count }, (_, i) => ({
          name: names[i]?.trim() || `بازیکن ${faNum(i + 1)}`,
          isBot: false,
          ci: i,
        }));
  return {
    players,
    positions: players.map(() => 0),
    stats: players.map(() => ({ asked: 0, correct: 0, wrong: 0 })),
    jumps: players.map(() => ({ up: 0, down: 0, shieldsUsed: 0, specialsHit: 0 })),
    inventories: players.map(() => createInitialInventory()),
  };
}

/** ساخت و ذخیرهٔ اسنپ‌شات نوبت جاری در `localStorage` */
export function persistTurnAutosave(
  bookId: string,
  meta: { boardId: BoardId; seed?: number; mode: Mode; botPersona: BotPersona; count: number; lesson: number; cat: CatKey; cur: number; qNum: number; secs: number },
  m: { players: Player[]; pos: number[]; stats: PStats[]; jumps: Journey[]; inv: PlayerInventory[]; rolls: number; mistakes?: MatchMistake[] },
): SnakesSavedSession {
  const session: SnakesSavedSession = {
    version: AUTOSAVE_SCHEMA_VERSION,
    savedAt: Date.now(),
    ...meta,
    players: m.players,
    positions: [...m.pos],
    stats: m.stats.map((s) => ({ ...s })),
    jumps: m.jumps.map((j) => ({ ...j })),
    inventories: m.inv.map((iv) => ({ ...iv })),
    rolls: m.rolls,
    mistakes: m.mistakes ? m.mistakes.map((item) => ({ ...item })) : [],
  };
  saveSnakesSession(bookId, session);
  return session;
}
