/**
 * کاتالوگ تعاریف نشان‌های افتخار و استخراجگر آمار بازی‌ها (تفکیک‌شده از badge-store).
 */

export interface BadgeContext {
  level: number;
  streakCount: number;
  streakBest: number;
  learnedCount: number;
  reviewSessions: number;
  quizPerfect: number;
  plays: Record<string, number>;
  bestScores: Record<string, number>;
  wins: Record<string, number>;
}

export interface BadgeDef {
  id: string;
  title: string;
  desc: string;
  emoji: string;
  coins: number;
  check: (ctx: BadgeContext) => boolean;
}

/** استخراج آمار بازی‌ها از localStorage (همه کتاب‌ها) برای ارزیابی نشان‌ها */
export function collectGameStats(): { plays: Record<string, number>; bestScores: Record<string, number> } {
  const plays: Record<string, number> = {};
  const bestScores: Record<string, number> = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key) continue;
      if (key.startsWith("visionone:game-plays:")) {
        const raw = localStorage.getItem(key);
        if (!raw) continue;
        const map = JSON.parse(raw) as Record<string, number>;
        for (const [g, n] of Object.entries(map)) plays[g] = (plays[g] ?? 0) + (n ?? 0);
      } else if (key.startsWith("visionone:game-best:")) {
        const raw = localStorage.getItem(key);
        if (!raw) continue;
        const val = JSON.parse(raw) as { score?: number };
        if (typeof val?.score === "number") bestScores[key] = val.score;
      }
    }
  } catch {
    /* noop */
  }
  return { plays, bestScores };
}

export const BADGES: BadgeDef[] = [
  { id: "quiz-100", title: "اولین آزمون ۱۰۰", desc: "یک آزمون کامل با درصد ۱۰۰ بزن", emoji: "💯", coins: 25, check: (c) => c.quizPerfect >= 1 },
  { id: "streak-7", title: "۷ روز پیاپی", desc: "زنجیرهٔ روزانه‌ات را به ۷ روز برسان", emoji: "🔥", coins: 30, check: (c) => c.streakCount >= 7 || c.streakBest >= 7 },
  { id: "word-hunter", title: "شکارچی واژه", desc: "۱۰۰ واژه را به فهرست یادگرفته‌ها اضافه کن", emoji: "🏹", coins: 35, check: (c) => c.learnedCount >= 100 },
  { id: "duel-hero", title: "قهرمان دوئل", desc: "۵ دور دوئل دونفره بازی کن", emoji: "⚔️", coins: 25, check: (c) => (c.plays["duel"] ?? 0) >= 5 },
  { id: "flappy-pilot", title: "خلبان فلپی", desc: "در فلپی گزینش امتیاز ۵۰ بگیر", emoji: "✈️", coins: 25, check: (c) => Object.entries(c.bestScores).some(([k, v]) => k.includes(":flappy-quiz:") && v >= 50) },
  { id: "game-explorer", title: "کاوشگر آزمایشگاه", desc: "۱۰ بازی متفاوت از آزمایشگاه را امتحان کن", emoji: "🧪", coins: 30, check: (c) => Object.keys(c.plays).length >= 10 },
  { id: "srs-master", title: "مرورگر حرفه‌ای", desc: "۱۰ جلسهٔ مرور هوشمند را تمام کن", emoji: "🧠", coins: 25, check: (c) => c.reviewSessions >= 10 },
  { id: "level-5", title: "ستارهٔ پنج", desc: "به سطح ۵ برس", emoji: "⭐", coins: 40, check: (c) => c.level >= 5 },
  { id: "wordle-champion", title: "وردل‌باز", desc: "۵ بار واژهٔ وردل ویژن را درست حدس بزن", emoji: "🟩", coins: 30, check: (c) => (c.wins["wordle"] ?? 0) >= 5 },
  { id: "word-search-perfect", title: "شکارچی بی‌نقص", desc: "یک دور شکار کلمه را با پیدا کردن همهٔ واژه‌ها تمام کن", emoji: "🎯", coins: 25, check: (c) => (c.wins["word-search"] ?? 0) >= 1 },
  { id: "memory-veteran", title: "دوست حافظه", desc: "۱۰ دور تطبیق حافظه بازی کن", emoji: "🧠", coins: 25, check: (c) => (c.plays["memory"] ?? 0) >= 10 },
  { id: "speed-150", title: "برق‌باز", desc: "در تست برقی به امتیاز ۱۵۰ برس", emoji: "⚡", coins: 30, check: (c) => Object.entries(c.bestScores).some(([k, v]) => k.includes(":speed-quiz:") && v >= 150) },
  { id: "hangman-rescuer", title: "نجات‌باز دارباز", desc: "۵ بار بادکنک دارباز را نجات بده", emoji: "🎈", coins: 30, check: (c) => (c.wins["hangman"] ?? 0) >= 5 },
  { id: "cloze-master", title: "جای‌خالی‌باز", desc: "۷ دور جای خالی را کامل کن", emoji: "✍️", coins: 25, check: (c) => (c.plays["cloze"] ?? 0) >= 7 },
  { id: "sentence-architect", title: "معمار جمله", desc: "۳ بار جملهٔ درهم‌ریخته را درست بچین", emoji: "🏗️", coins: 30, check: (c) => (c.wins["sentence-builder"] ?? 0) >= 3 },
  { id: "listening-ear", title: "گوش تیز", desc: "۳ دور شکار صدا را ببر", emoji: "👂", coins: 30, check: (c) => (c.wins["listening-hunt"] ?? 0) >= 3 },
  { id: "snake-charmer", title: "مارباز", desc: "۵ دور مار و پله بازی کن", emoji: "🐍", coins: 25, check: (c) => (c.plays["snakes-ladders"] ?? 0) >= 5 },
  { id: "crossword-cracker", title: "جدول‌باز", desc: "یک جدول متقاطع را کامل حل کن", emoji: "🧩", coins: 35, check: (c) => (c.wins["crossword"] ?? 0) >= 1 },
  { id: "sharpshooter", title: "تک‌تیرانداز", desc: "در شوتر آموزشی به امتیاز ۳۰۰ برس", emoji: "🎯", coins: 35, check: (c) => Object.entries(c.bestScores).some(([k, v]) => k.includes(":fps-shooter:") && v >= 300) },
  { id: "lab-regular", title: "بومرد آزمایشگاه", desc: "مجموع ۴۰ دور از بازی‌های آزمایشگاه انجام بده", emoji: "🔁", coins: 40, check: (c) => Object.values(c.plays).reduce((s, n) => s + n, 0) >= 40 },
];
