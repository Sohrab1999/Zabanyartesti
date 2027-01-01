"use client";

/**
 * contracts — موتور منطق قراردادهای روزانه و پیشرفت مأموریت‌ها
 */

import {
  DailyContract,
  DailyContractProgress,
  getTodayDateKey,
  hashChallengeSeed,
  mulberry32,
  SessionContractInput,
} from "./contracts-seed";

export {
  generateChallengeCode,
  getTodayDateKey,
  hashChallengeSeed,
  mulberry32,
  normalizeChallengeCode,
} from "./contracts-seed";
export type {
  ContractKind,
  DailyContract,
  DailyContractProgress,
  SessionContractInput,
} from "./contracts-seed";

export const CONTRACT_TEMPLATES: DailyContract[] = [
  {
    id: "sniper-hits",
    kind: "sniper-hits",
    titleFa: "تک‌تیرانداز دقیق",
    descFa: "۸ پاسخ درست با اسلحهٔ تک‌تیرانداز ثبت کن",
    target: 8,
    rewardXp: 120,
    icon: "🎯",
  },
  {
    id: "combo-streak",
    kind: "combo-streak",
    titleFa: "زنجیرهٔ آتشین",
    descFa: "در یک مأموریت به کمبوی متوالی ۶× برس",
    target: 6,
    rewardXp: 150,
    icon: "🔥",
  },
  {
    id: "boss-slayer",
    kind: "boss-slayer",
    titleFa: "شکارچی رئیس واژه",
    descFa: "۱ رئیس واژه (Boss) را در پایان مأموریت شکست بده",
    target: 1,
    rewardXp: 180,
    icon: "👾",
  },
  {
    id: "redemption-clear",
    kind: "redemption-clear",
    titleFa: "بازپس‌گیری بی‌نقص",
    descFa: "۳ واژه را در موج بازپس‌گیری تثبیت کن",
    target: 3,
    rewardXp: 110,
    icon: "♻️",
  },
  {
    id: "flawless-wave",
    kind: "flawless-wave",
    titleFa: "موج تسلط",
    descFa: "۲ موج کامل (۱۰ سؤال) را با موفقیت پشت سر بگذار",
    target: 2,
    rewardXp: 140,
    icon: "🌊",
  },
  {
    id: "airborne-hunter",
    kind: "airborne-hunter",
    titleFa: "شکارچی هوابرد",
    descFa: "۳ هدف درست را در حالت پرش یا اسکوپ شکار کن",
    target: 3,
    rewardXp: 130,
    icon: "🦅",
  },
];

const dailyContractsCache = new Map<string, DailyContract[]>();

export function clearDailyContractsCache(): void {
  dailyContractsCache.clear();
}

export function getDailyContracts(dateKey: string = getTodayDateKey()): DailyContract[] {
  const cached = dailyContractsCache.get(dateKey);
  if (cached) return cached;

  const rng = mulberry32(hashChallengeSeed(`DAILY:${dateKey}`));
  const pool = [...CONTRACT_TEMPLATES];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = pool[i]!;
    pool[i] = pool[j]!;
    pool[j] = tmp;
  }
  const result = pool.slice(0, 3).map((c) => ({
    ...c,
    id: `${dateKey}:${c.kind}`,
  }));

  if (dailyContractsCache.size >= 32) dailyContractsCache.clear();
  dailyContractsCache.set(dateKey, result);
  return result;
}

export function updateDailyContractsProgress(
  prev: DailyContractProgress | null | undefined,
  contracts: DailyContract[],
  session: SessionContractInput,
  dateKey: string = getTodayDateKey(),
): { next: DailyContractProgress; newlyCompleted: DailyContract[]; bonusXp: number } {
  const base: DailyContractProgress =
    prev && prev.dateKey === dateKey
      ? {
          dateKey,
          values: { ...prev.values },
          completedIds: [...prev.completedIds],
        }
      : {
          dateKey,
          values: {},
          completedIds: [],
        };

  const newlyCompleted: DailyContract[] = [];
  let bonusXp = 0;

  for (const c of contracts) {
    const cur = base.values[c.id] ?? 0;
    let nextVal = cur;
    switch (c.kind) {
      case "sniper-hits":
        nextVal = Math.min(c.target, cur + Math.max(0, session.sniperCorrect));
        break;
      case "combo-streak":
        nextVal = Math.min(c.target, Math.max(cur, session.bestCombo));
        break;
      case "boss-slayer":
        nextVal = Math.min(c.target, cur + (session.bossDefeated ? 1 : 0));
        break;
      case "redemption-clear":
        nextVal = Math.min(c.target, cur + Math.max(0, session.redemptionFixed));
        break;
      case "flawless-wave":
        nextVal = Math.min(c.target, cur + Math.max(0, session.wavesCleared));
        break;
      case "airborne-hunter":
        nextVal = Math.min(c.target, cur + Math.max(0, session.airborneHits));
        break;
    }
    base.values[c.id] = nextVal;
    if (nextVal >= c.target && !base.completedIds.includes(c.id)) {
      base.completedIds.push(c.id);
      newlyCompleted.push(c);
      bonusXp += c.rewardXp;
    }
  }

  return { next: base, newlyCompleted, bonusXp };
}
