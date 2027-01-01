"use client";

import { useMemo, useSyncExternalStore } from "react";
import { awardXp, awardCoins, emitGamify } from "./xp-store";
import { createPersistedStore } from "./persisted-store";
import { localDayNumber, useLocalDay } from "./local-day";

/**
 * استور ماموریت‌های روزانه — کلید پویا بر اساس روز محلی (`visionone:missions:{day}`).
 */

const POOL_PREFIX = "visionone:missions:";

export interface QuestDef {
  id: string;
  title: string;
  emoji: string;
  target: number;
  xp: number;
  coins: number;
}

export const QUEST_POOL: QuestDef[] = [
  { id: "srs-review-10", title: "۱۰ کارت مرور SRS را بزن", emoji: "🧠", target: 10, xp: 40, coins: 8 },
  { id: "quiz-1", title: "۱ آزمون کامل بده", emoji: "📋", target: 1, xp: 30, coins: 6 },
  { id: "game-2", title: "۲ دور از آزمایشگاه بازی کن", emoji: "🎮", target: 2, xp: 35, coins: 8 },
  { id: "practice-20", title: "۲۰ واژه تمرین کن", emoji: "📚", target: 20, xp: 40, coins: 8 },
  { id: "match-1", title: "۱ دور بازی تطبیق بزن", emoji: "🧩", target: 1, xp: 25, coins: 5 },
  { id: "flappy-1", title: "۱ دور فلپی گزینش پرواز کن", emoji: "✈️", target: 1, xp: 25, coins: 5 },
  { id: "wordle-win-2", title: "۲ برد در وردل ویژن", emoji: "🟩", target: 2, xp: 35, coins: 8 },
  { id: "memory-pairs-10", title: "۱۰ جفت درست در تطبیق حافظه", emoji: "🃏", target: 10, xp: 30, coins: 6 },
  { id: "answers-20", title: "۲۰ پاسخ درست در بازی‌های آزمایشگاه", emoji: "🎯", target: 20, xp: 40, coins: 8 },
];

export interface Mission {
  id: string;
  progress: number;
  done: boolean;
  claimed: boolean;
}

interface MissionData {
  day: number;
  quests: Mission[];
}

/** انتخاب دترمینیستیک ۳ کوئست از استخر بر اساس seed روز محلی */
function pickQuests(day: number): Mission[] {
  let h = (day * 2654435761) % 4294967296;
  const pick = (): number => {
    h = (h * 1103515245 + 12345) % 2147483648;
    return h / 2147483648;
  };
  const pool = [...QUEST_POOL];
  const chosen: QuestDef[] = [];
  while (chosen.length < Math.min(3, pool.length)) {
    const idx = Math.floor(pick() * pool.length);
    chosen.push(pool.splice(idx, 1)[0]!);
  }
  return chosen.map((q) => ({ id: q.id, progress: 0, done: false, claimed: false }));
}

function keyOf(day: number): string {
  return `${POOL_PREFIX}${day}`;
}

const EMPTY_MISSION_DATA: MissionData = { day: 0, quests: [] };
let fallbackDay = 0;
let fallbackData: MissionData = EMPTY_MISSION_DATA;

function defaultForDay(day: number): MissionData {
  if (fallbackDay !== day) {
    fallbackDay = day;
    fallbackData = { day, quests: pickQuests(day) };
  }
  return fallbackData;
}

const missionStore = createPersistedStore<MissionData>({
  key: () => keyOf(localDayNumber()),
  initial: EMPTY_MISSION_DATA,
  onWrite: (data) => {
    try {
      localStorage.removeItem(keyOf(data.day - 14));
    } catch {
      /* noop */
    }
  },
});

function read(today: number = localDayNumber()): MissionData {
  const cur = missionStore.get();
  return cur.day === today ? cur : defaultForDay(today);
}

export function subscribeMissions(cb: () => void): () => void {
  return missionStore.subscribe(cb);
}

/** ثبت پیشرفت یک کوئست از نقاط رویدادی */
export function missionProgress(id: string, delta: number): boolean {
  if (!delta) return false;
  const cur = read();
  const quests = cur.quests.map((m) => ({ ...m }));
  const q = quests.find((m) => m.id === id);
  if (!q || q.done) return false;
  const def = QUEST_POOL.find((d) => d.id === id);
  if (!def) return false;
  q.progress = Math.min(def.target, q.progress + delta);
  if (q.progress >= def.target) {
    q.done = true;
    emitGamify({ type: "mission-done", quest: { id: def.id, title: def.title, emoji: def.emoji } });
  }
  missionStore.set({ day: cur.day, quests });
  return q.done;
}

/** گرفتن جایزهٔ کوئست کامل‌شده */
export function claimMission(id: string): boolean {
  const cur = read();
  const quests = cur.quests.map((m) => ({ ...m }));
  const q = quests.find((m) => m.id === id);
  const def = QUEST_POOL.find((d) => d.id === id);
  if (!q || !def || !q.done || q.claimed) return false;
  q.claimed = true;
  missionStore.set({ day: cur.day, quests });
  awardXp(def.xp, `ماموریت: ${def.title}`);
  awardCoins(def.coins, `ماموریت: ${def.title}`);
  return true;
}

export interface MissionView extends Mission {
  def: QuestDef;
}

const SERVER_MISSIONS: MissionData = { day: 0, quests: [] };

export function useMissions(): { day: number; quests: MissionView[] } {
  const today = useLocalDay();
  const data = useSyncExternalStore(subscribeMissions, () => read(today), () => SERVER_MISSIONS);
  return useMemo(() => ({
    day: data.day,
    quests: data.quests
      .map((q) => {
        const def = QUEST_POOL.find((d) => d.id === q.id);
        return def ? { ...q, def } : null;
      })
      .filter((q): q is MissionView => q !== null),
  }), [data]);
}

export function readMissions(): MissionData { return read(); }
