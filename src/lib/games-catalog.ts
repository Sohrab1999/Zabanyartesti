/**
 * منبع حقیقت واحد (Single Source of Truth) کاتالوگ بازی‌های کتابخانه ویژن.
 *
 * تفکیک دقیق:
 * - `PLAYABLE_GAME_CATALOG`: ۱۶ بازی واقعی و قابل‌اجرا (۱۵ بازی آزمایشگاه + دوئل آنلاین)
 *   که هم در آزمایشگاه بازی‌ها و هم در رده‌بندی و KPI بدون واگرایی مصرف می‌شوند.
 * - `LEGACY_CHALLENGE_CATALOG`: ۶ کلید قدیمی چالش‌های کلاسی (`playable: false`)
 *   جهت حفظ سازگاری عقب‌رو با دیتابیس و قرارداد `CHALLENGE_GAMES`.
 */

export type PlayableGameKey =
  | "memory"
  | "scramble"
  | "cloze"
  | "word-search"
  | "speed-quiz"
  | "flappy-quiz"
  | "snakes-ladders"
  | "crossword"
  | "wordle"
  | "hangman"
  | "sentence-builder"
  | "duel"
  | "duel-online"
  | "listening-hunt"
  | "adventure-map"
  | "fps-shooter";

export type HubGameKey = Exclude<PlayableGameKey, "duel-online">;

export type LegacyChallengeGameKey =
  | "spelling-bee"
  | "20-questions"
  | "odd-one-out"
  | "riddles"
  | "proverbs"
  | "connections";

export type CatalogGameKey = PlayableGameKey | LegacyChallengeGameKey;

export type GameCategory =
  | "vocab-puzzle"
  | "arcade-action"
  | "grammar-audio"
  | "multiplayer-adventure";

export type GameTier = "featured" | "standard";

export interface GameCatalogEntry {
  key: CatalogGameKey;
  name: string;
  skill: string;
  playable: boolean;
}

export interface PlayableGameEntry extends GameCatalogEntry {
  key: PlayableGameKey;
  playable: true;
  category: GameCategory;
  tier: GameTier;
  durationLabel: string;
  /** بازی‌های سنگین WebGL/3D که نباید در پس‌زمینهٔ Idle خودکار دانلود شوند */
  heavyWebGL?: boolean;
}

export const PLAYABLE_GAME_CATALOG: readonly PlayableGameEntry[] = [
  { key: "memory", name: "تطبیق حافظه", skill: "حافظه و واژه", playable: true, category: "vocab-puzzle", tier: "standard", durationLabel: "۲ دقیقه" },
  { key: "scramble", name: "حروف جابه‌جا", skill: "املا و حروف", playable: true, category: "vocab-puzzle", tier: "standard", durationLabel: "۲ دقیقه" },
  { key: "cloze", name: "جای خالی", skill: "بافت متن", playable: true, category: "grammar-audio", tier: "standard", durationLabel: "۲ دقیقه" },
  { key: "word-search", name: "شکار کلمه", skill: "الگویاب واژه", playable: true, category: "vocab-puzzle", tier: "standard", durationLabel: "۳ دقیقه" },
  { key: "speed-quiz", name: "تست برقی", skill: "سرعت و کمبو", playable: true, category: "arcade-action", tier: "standard", durationLabel: "۱ دقیقه" },
  { key: "flappy-quiz", name: "فلپی گزینش", skill: "پرواز و واکنش", playable: true, category: "arcade-action", tier: "standard", durationLabel: "۲ دقیقه" },
  { key: "snakes-ladders", name: "مار و پله واژگانی", skill: "تخته و تاس", playable: true, category: "multiplayer-adventure", tier: "standard", durationLabel: "۴ دقیقه" },
  { key: "crossword", name: "جدول متقاطع", skill: "جدول و املا", playable: true, category: "vocab-puzzle", tier: "standard", durationLabel: "۴ دقیقه" },
  { key: "wordle", name: "وردل ویژن", skill: "استنتاج ۵حرفی", playable: true, category: "vocab-puzzle", tier: "standard", durationLabel: "۲ دقیقه" },
  { key: "hangman", name: "دارباز", skill: "حدس حرف‌به‌حرف", playable: true, category: "vocab-puzzle", tier: "standard", durationLabel: "۲ دقیقه" },
  { key: "sentence-builder", name: "سازنده جمله", skill: "جمله‌سازی و گرامر", playable: true, category: "grammar-audio", tier: "standard", durationLabel: "۳ دقیقه" },
  { key: "duel", name: "دوئل دونفره (روی یک دستگاه)", skill: "رقابت دونفره", playable: true, category: "multiplayer-adventure", tier: "standard", durationLabel: "۲ دقیقه" },
  { key: "duel-online", name: "آرنای دوئل", skill: "رقابت زنده و چالش نوبتی", playable: true, category: "multiplayer-adventure", tier: "featured", durationLabel: "۲ دقیقه" },
  { key: "listening-hunt", name: "شکار صدا", skill: "شنیداری خالص", playable: true, category: "grammar-audio", tier: "standard", durationLabel: "۲ دقیقه" },
  { key: "adventure-map", name: "نقشه ماجراجویی", skill: "مسیر ۸ مرحله‌ای", playable: true, category: "multiplayer-adventure", tier: "featured", durationLabel: "۵ دقیقه" },
  { key: "fps-shooter", name: "شوتر آموزشی", skill: "هدف‌گیری سه‌بعدی", playable: true, category: "arcade-action", tier: "featured", durationLabel: "۳ دقیقه", heavyWebGL: true },
];

export const PLAYABLE_GAME_MAP: Readonly<Record<PlayableGameKey, PlayableGameEntry>> = Object.freeze(
  Object.fromEntries(PLAYABLE_GAME_CATALOG.map((g) => [g.key, g])) as Record<PlayableGameKey, PlayableGameEntry>,
);

export const LEGACY_CHALLENGE_CATALOG: readonly (GameCatalogEntry & {
  key: LegacyChallengeGameKey;
  playable: false;
})[] = [
  { key: "spelling-bee", name: "ملکه املا", skill: "املا", playable: false },
  { key: "20-questions", name: "بیست‌سؤالی", skill: "استنتاج", playable: false },
  { key: "odd-one-out", name: "کلمه ناهماهنگ", skill: "دسته‌بندی", playable: false },
  { key: "riddles", name: "معماهای زبانی", skill: "معما", playable: false },
  { key: "proverbs", name: "ضرب‌المثل‌ها", skill: "اصطلاحات", playable: false },
  { key: "connections", name: "پیوند واژگان", skill: "ارتباط معنایی", playable: false },
];

export const ALL_GAME_CATALOG: readonly GameCatalogEntry[] = [
  ...PLAYABLE_GAME_CATALOG,
  ...LEGACY_CHALLENGE_CATALOG,
];

const EXTRA_LABELS: Record<string, string> = {
  quiz: "آزمون",
  match: "تطبیق",
  falling: "کلمات بارانی",
  fps: "شوتر آموزشی",
};

export const KPI_GAME_LABELS: Record<string, string> = Object.freeze({
  ...EXTRA_LABELS,
  ...Object.fromEntries(ALL_GAME_CATALOG.map((g) => [g.key, g.name])),
});

export function getCanonicalGameTitle(game: string): string {
  const norm = (game || "").trim().toLowerCase();
  return KPI_GAME_LABELS[norm] ?? game;
}

export function getPlayableGameEntry(key: PlayableGameKey): PlayableGameEntry {
  return PLAYABLE_GAME_MAP[key];
}

export function isPlayableGameKey(key: string): key is PlayableGameKey {
  return Object.prototype.hasOwnProperty.call(PLAYABLE_GAME_MAP, key);
}
