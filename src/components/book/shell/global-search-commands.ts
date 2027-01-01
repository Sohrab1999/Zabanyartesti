import { BOOKS } from "@/data/books/registry";
import type { BookId } from "@/data/books/types";
import { PLAYABLE_GAME_CATALOG, type PlayableGameKey } from "@/lib/games-catalog";
import { normalizeSearchText } from "@/lib/search-normalizer";
import { NAV, type ViewId } from "./nav-config";

export type PaletteToolId = "theme-dark" | "theme-light" | "kpi-dashboard" | "game-leaderboard";
export type PaletteCommandKind = "studio" | "game" | "book" | "tool";

export type PaletteCommand =
  | { id: string; kind: "studio"; view: ViewId; label: string; subtitle: string; badge: string }
  | { id: string; kind: "game"; gameKey: PlayableGameKey; label: string; subtitle: string; badge: string }
  | { id: string; kind: "book"; bookId: BookId; emoji: string; label: string; subtitle: string; badge: string }
  | { id: string; kind: "tool"; toolId: PaletteToolId; label: string; subtitle: string; badge: string };

interface IndexedPaletteCommand {
  cmd: PaletteCommand;
  normLabel: string;
  normSub: string;
  normKeywords: string[];
  featuredRank: number;
}

const STUDIO_META: Partial<Record<ViewId, { sub: string; kw: string[]; feat?: number }>> = {
  home: { sub: "صفحه اصلی و جلد کتاب فعال", kw: ["home", "cover", "جلد", "خانه"] },
  contents: { sub: "فهرست درس‌ها و فصل‌های کتاب", kw: ["contents", "lessons", "فهرست", "درس"] },
  vocab: { sub: "واژگان درس‌به‌درس با تلفظ و مثال", kw: ["vocab", "words", "واژه", "لغت", "واژگان"] },
  flashcards: { sub: "تمرین فلش‌کارت سه‌بعدی و جعبه‌های یادگیری", kw: ["flashcard", "فلش", "کارت", "تمرین"] },
  review: { sub: "مرور هوشمند SRS و واژه‌های سررسید امروز", kw: ["srs", "review", "مرور", "حافظه", "امروز"], feat: 1 },
  notebook: { sub: "دفتر خطاها و تحلیل نقاط ضعف آزمون", kw: ["notebook", "خطا", "اشتباه", "دفتر"], feat: 5 },
  grammar: { sub: "درسنامه‌های تعاملی گرامر و نکات امتحانی", kw: ["grammar", "گرامر", "دستور", "قواعد"] },
  quiz: { sub: "استودیو آزمون چهارگزینه‌ای و شبیه‌ساز", kw: ["quiz", "exam", "test", "آزمون", "تست", "امتحان"] },
  games: { sub: "آزمایشگاه بازی‌های آموزشی و دوئل آنلاین", kw: ["game", "arcade", "بازی", "بازی ها", "آرکید"], feat: 2 },
  rewards: { sub: "استودیو جایزه‌ها، مأموریت‌های روزانه و فروشگاه", kw: ["rewards", "shop", "جایزه", "ماموریت", "فروشگاه"] },
  stats: { sub: "کارنامه تحلیلی، نمودار پیشرفت و نشان‌ها", kw: ["stats", "آمار", "کارنامه", "نمودار"] },
  compare: { sub: "مقایسه پیشرفت و واژگان بین کتاب‌ها", kw: ["compare", "مقایسه"] },
  texts: { sub: "متن‌های خوانداری و مکالمه‌های دوزبانه", kw: ["texts", "reading", "conversation", "متن", "ریدینگ", "مکالمه"] },
  speaking: { sub: "آزمایشگاه گفتار، تلفظ و مکالمه تعاملی", kw: ["speaking", "pronunciation", "تلفظ", "گفتار", "مکالمه", "صدا"], feat: 4 },
  class: { sub: "کلاس مجازی، تکالیف و چالش زنده کلاسی", kw: ["class", "کلاس", "تکلیف", "مدرسه"] },
  dict: { sub: "دیکشنری جامع هوشمند و واژه‌یاب ۱۱ کتاب", kw: ["dictionary", "dict", "دیکشنری", "فرهنگ", "معنی"], feat: 6 },
  verbs: { sub: "جدول افعال بی‌قاعده انگلیسی با تلفظ", kw: ["verbs", "irregular", "فعل", "افعال", "بی قاعده"] },
  tutor: { sub: "معلم هوشمند، داستان‌ساز و تحلیلگر خطا", kw: ["tutor", "ai", "معلم", "دستیار", "هوش مصنوعی"], feat: 3 },
};

const GAME_EXTRA_KW: Partial<Record<PlayableGameKey, string[]>> = {
  wordle: ["وردل", "wordle", "۵ حرفی"],
  "fps-shooter": ["شوتر", "تیراندازی", "fps", "shooter", "سه بعدی"],
  "duel-online": ["دوئل", "آنلاین", "duel", "online", "رقابت"],
  duel: ["دوئل", "دونفره", "duel"],
  hangman: ["دارباز", "hangman", "حدس"],
  crossword: ["جدول", "crossword", "متقاطع"],
  "adventure-map": ["ماجراجویی", "نقشه", "adventure"],
  "listening-hunt": ["شنیداری", "صدا", "listening"],
  "flappy-quiz": ["فلپی", "flappy", "پرواز"],
  "snakes-ladders": ["مار و پله", "مارپله", "snakes"],
};

const BOOK_EXTRA_KW: Partial<Record<BookId, string[]>> = {
  "vision-one": ["دهم", "10", "ویژن ۱", "vision 1", "vision one"],
  "grade-7": ["هفتم", "7", "پراسپکت ۱", "prospect 1"],
  "grade-8": ["هشتم", "8", "پراسپکت ۲", "prospect 2"],
  "grade-9": ["نهم", "9", "پراسپکت ۳", "prospect 3"],
  "grade-11": ["یازدهم", "11", "ویژن ۲", "vision 2", "vision two"],
  "grade-12": ["دوازدهم", "12", "ویژن ۳", "vision 3", "کنکور", "نهایی"],
  collocations: ["کالوکیشن", "هم آیی", "collocation", "1000"],
  "hill-intro": ["هیل", "داستان", "مقدماتی", "hill", "intro"],
  "hill-elem": ["هیل", "داستان", "مبتدی", "hill", "elementary"],
  "hill-inter": ["هیل", "داستان", "متوسط", "hill", "intermediate"],
  "hill-adv": ["هیل", "داستان", "پیشرفته", "hill", "advanced"],
};

let cachedIndex: IndexedPaletteCommand[] | null = null;

function buildCommandIndex(): IndexedPaletteCommand[] {
  if (cachedIndex) return cachedIndex;
  const items: IndexedPaletteCommand[] = [];

  const push = (cmd: PaletteCommand, keywords: string[], featuredRank = 99) => {
    items.push({
      cmd,
      normLabel: normalizeSearchText(cmd.label),
      normSub: normalizeSearchText(cmd.subtitle),
      normKeywords: keywords.map((k) => normalizeSearchText(k)).filter(Boolean),
      featuredRank,
    });
  };

  for (const nav of NAV) {
    const m = STUDIO_META[nav.id];
    push({ id: `studio:${nav.id}`, kind: "studio", view: nav.id, label: nav.label, subtitle: m?.sub ?? `پرش سریع به ${nav.label}`, badge: "استودیو" }, [nav.id, nav.label, ...(m?.kw ?? [])], m?.feat ?? 99);
  }
  for (const g of PLAYABLE_GAME_CATALOG) {
    push({ id: `game:${g.key}`, kind: "game", gameKey: g.key, label: g.name, subtitle: `${g.skill} · ${g.durationLabel}`, badge: "بازی" }, [g.key, g.name, g.skill, "بازی", "game", ...(GAME_EXTRA_KW[g.key] ?? [])], g.key === "wordle" ? 7 : 99);
  }
  for (const b of BOOKS) {
    push({ id: `book:${b.id}`, kind: "book", bookId: b.id, emoji: b.emoji, label: `${b.gradeLabel} — ${b.title}`, subtitle: b.tagline, badge: "کتاب" }, [b.id, b.title, b.gradeLabel, "کتاب", "پایه", ...(BOOK_EXTRA_KW[b.id] ?? [])], 99);
  }

  push({ id: "tool:theme-dark", kind: "tool", toolId: "theme-dark", label: "فعال‌سازی پوسته تیره", subtitle: "تغییر ظاهر برنامه به حالت شب (Dark Mode)", badge: "ابزار" }, ["پوسته تیره", "تم تیره", "حالت شب", "تاریک", "dark", "theme", "night"], 8);
  push({ id: "tool:theme-light", kind: "tool", toolId: "theme-light", label: "فعال‌سازی پوسته روشن", subtitle: "تغییر ظاهر برنامه به حالت روز (Light Mode)", badge: "ابزار" }, ["پوسته روشن", "تم روشن", "حالت روز", "روشن", "light", "theme", "day"], 99);
  push({ id: "tool:kpi", kind: "tool", toolId: "kpi-dashboard", label: "داشبورد سلامت بازی‌ها", subtitle: "نمای معلم/خانواده — روند روزانه و درس‌های نیازمند تمرین", badge: "ابزار" }, ["داشبورد", "سلامت", "kpi", "معلم", "خانواده", "گزارش"], 9);
  push({ id: "tool:leaderboard", kind: "tool", toolId: "game-leaderboard", label: "رده‌بندی هفتگی بازی‌ها", subtitle: "تاپ ۱۰ هر بازی در هفتهٔ جاری", badge: "ابزار" }, ["رده بندی", "تاپ ۱۰", "جدول امتیازات", "leaderboard", "رتبه"], 10);

  cachedIndex = items;
  return items;
}

function scoreEntry(entry: IndexedPaletteCommand, needle: string): number {
  let best = 0;
  const check = (text: string, weight: number) => {
    if (!text) return;
    if (text === needle) best = Math.max(best, weight + 30);
    else if (text.startsWith(needle)) best = Math.max(best, weight + 20);
    else if (text.includes(needle)) best = Math.max(best, weight + 10);
  };
  check(entry.normLabel, 10);
  for (const kw of entry.normKeywords) check(kw, 6);
  check(entry.normSub, 2);
  return best;
}

export function matchPaletteCommands(
  rawQuery: string,
  activeBookId?: BookId | null,
): { isCommandMode: boolean; commands: PaletteCommand[] } {
  const trimmed = rawQuery.trim();
  const isCommandMode = trimmed.startsWith(">");
  const needle = normalizeSearchText(isCommandMode ? trimmed.slice(1) : trimmed);
  const index = buildCommandIndex();
  const limit = isCommandMode ? 8 : 3;

  if (isCommandMode && !needle) {
    return {
      isCommandMode: true,
      commands: [...index].sort((a, b) => a.featuredRank - b.featuredRank).slice(0, limit).map((e) => e.cmd),
    };
  }
  if (!isCommandMode && needle.length < 2) return { isCommandMode: false, commands: [] };

  const scored: Array<{ score: number; order: number; cmd: PaletteCommand }> = [];
  index.forEach((entry, order) => {
    if (entry.cmd.kind === "book" && activeBookId && entry.cmd.bookId === activeBookId && !isCommandMode) return;
    const score = scoreEntry(entry, needle);
    if (score > 0) scored.push({ score, order, cmd: entry.cmd });
  });

  scored.sort((a, b) => b.score - a.score || a.order - b.order);
  return { isCommandMode, commands: scored.slice(0, limit).map((s) => s.cmd) };
}
