import {
  Bird,
  Blocks,
  Brain,
  Compass,
  Crosshair,
  Dices,
  Grid3x3,
  Headphones,
  LayoutGrid,
  PencilLine,
  Search,
  Shuffle,
  SpellCheck2,
  Swords,
  Zap,
  type LucideIcon,
} from "lucide-react";
import {
  PLAYABLE_GAME_MAP,
  type GameCategory,
  type GameTier,
  type HubGameKey,
} from "@/lib/games-catalog";

export type GameKey = HubGameKey;

export interface GameInfo {
  key: GameKey;
  name: string;
  skill: string;
  category: GameCategory;
  tier: GameTier;
  durationLabel: string;
  heavyWebGL?: boolean;
  desc: string;
  icon: LucideIcon;
  /** کلاس رنگ مربع آیکون — فقط emerald/amber/teal */
  tile: string;
}

interface GameUiSpec {
  key: GameKey;
  desc: string;
  icon: LucideIcon;
  tile: string;
}

const TILE_EMERALD = "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400";
const TILE_AMBER = "bg-amber-500/15 text-amber-600 dark:text-amber-400";
const TILE_TEAL = "bg-teal-500/15 text-teal-600 dark:text-teal-400";

function buildGameInfo(spec: GameUiSpec): GameInfo {
  const canonical = PLAYABLE_GAME_MAP[spec.key];
  return {
    key: spec.key,
    name: canonical.name,
    skill: canonical.skill,
    category: canonical.category,
    tier: canonical.tier,
    durationLabel: canonical.durationLabel,
    heavyWebGL: canonical.heavyWebGL,
    desc: spec.desc,
    icon: spec.icon,
    tile: spec.tile,
  };
}

const CORE_SPECS: readonly GameUiSpec[] = [
  {
    key: "memory",
    desc: "کارت‌ها رو به پایین‌اند؛ هر واژه انگلیسی و معنی فارسی‌اش را جفت کن — کمترین حرکت و زمان!",
    icon: LayoutGrid,
    tile: TILE_EMERALD,
  },
  {
    key: "scramble",
    desc: "حروف واژه به‌هم ریخته‌اند؛ با معنی فارسی حدس بزن و حروف را سر جای خودشان بچین.",
    icon: Shuffle,
    tile: TILE_AMBER,
  },
  {
    key: "cloze",
    desc: "جمله‌های خود متن‌ها و مکالمه‌های کتاب با جای خالی؛ واژه درست را از سه گزینه انتخاب کن.",
    icon: PencilLine,
    tile: TILE_TEAL,
  },
  {
    key: "word-search",
    desc: "واژه‌های درس در جدول حروف پنهان شده‌اند؛ با معنی فارسی دنبالشان بگرد و پیدا کن.",
    icon: Search,
    tile: TILE_EMERALD,
  },
  {
    key: "speed-quiz",
    desc: "۶۰ ثانیه فرصت داری! پاسخ پیاپی درست کمبو می‌سازد و امتیازت را ×۲ و ×۳ می‌کند.",
    icon: Zap,
    tile: TILE_AMBER,
  },
];

const EXTRA_SPECS: readonly GameUiSpec[] = [
  {
    key: "flappy-quiz",
    desc: "پرنده را در پرواز نگه دار و دقیقاً از دروازهٔ گزینهٔ درست عبور کن — کمبو سرعت را بیشتر می‌کند!",
    icon: Bird,
    tile: TILE_EMERALD,
  },
  {
    key: "snakes-ladders",
    desc: "تخته کلاسیک ۱۰۰ خانه؛ برای تاس انداختن سؤال را درست جواب بده — ۲ تا ۴ نفر یا مقابل ربات.",
    icon: Dices,
    tile: TILE_AMBER,
  },
  {
    key: "crossword",
    desc: "جدول از واژگان خود درس ساخته می‌شود؛ با سرنخ فارسی، حرف‌به‌حرف پر کن.",
    icon: Grid3x3,
    tile: TILE_TEAL,
  },
  {
    key: "wordle",
    desc: "واژهٔ ۵ حرفی را در ۶ فرصت حدس بزن؛ رنگ حرف‌ها راهنمایت است — حالت روزانه و بی‌نهایت.",
    icon: SpellCheck2,
    tile: TILE_EMERALD,
  },
  {
    key: "hangman",
    desc: "با راهنمای معنی فارسی، حرف‌به‌حرف واژه را پیدا کن؛ هر خطا یک بادکنک می‌ترکد!",
    icon: Brain,
    tile: TILE_AMBER,
  },
  {
    key: "sentence-builder",
    desc: "کلمات جمله‌های کتاب به‌هم ریخته‌اند؛ با راهنمای ترجمه، ترتیب را درست بچین.",
    icon: Blocks,
    tile: TILE_TEAL,
  },
  {
    key: "duel",
    desc: "صفحه دو نیمه می‌شود؛ دو بازیکن هم‌زمان به سؤال‌های یکسان جواب می‌دهند — برنده دور زیادتر!",
    icon: Swords,
    tile: TILE_EMERALD,
  },
  {
    key: "listening-hunt",
    desc: "کلمه را فقط گوش کن و معنی درست را از بین ۴ گزینه شکار کن — تمرین شنیداری خالص.",
    icon: Headphones,
    tile: TILE_AMBER,
  },
  {
    key: "adventure-map",
    desc: "مسیر ۸ مرحله‌ای با ۴ نوع مینی‌بازی؛ هر مرحله تا ۳ ستاره — نقشه با تو پیش می‌رود!",
    icon: Compass,
    tile: TILE_TEAL,
  },
  {
    key: "fps-shooter",
    desc: "میدان سه‌بعدی با اهداف متحرک؛ سؤال را بالای صفحه بخوان و به گزینهٔ درست شلیک کن!",
    icon: Crosshair,
    tile: TILE_EMERALD,
  },
];

export const GAMES: readonly GameInfo[] = CORE_SPECS.map(buildGameInfo);
export const GAMES_EXTRA: readonly GameInfo[] = EXTRA_SPECS.map(buildGameInfo);
export const ALL_GAMES: readonly GameInfo[] = [...GAMES, ...GAMES_EXTRA];
