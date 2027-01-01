import { BOOKS } from "@/data/books/registry";
import { faNum } from "@/lib/class-store";
import { KPI_GAME_LABELS } from "@/lib/games-catalog";

export interface DayCount {
  date: string;
  starts: number;
}

export interface GameRow {
  game: string;
  starts: number;
  ends: number;
  abandons: number;
  srsWrong: number;
}

export interface KpiLevelRow {
  level: string;
  seeds: number;
  wrongSum: number;
}

export interface KpiResponse {
  generatedAt: string;
  windowDays: number;
  k1: { sessionsByDay: DayCount[]; totalStarts: number };
  k2: {
    starts: number;
    ends: number;
    abandons: number;
    abandonRatio: number | null;
    medianDurationSec: number | null;
  };
  k3: { seedEvents: number; wrongSum: number; byLevel: KpiLevelRow[] };
  perGame: GameRow[];
}

export type FetchStatus = "idle" | "loading" | "ok" | "error";

export const WINDOW_OPTIONS = [7, 14, 30] as const;

export const GAME_LABELS: Record<string, string> = KPI_GAME_LABELS;

const CAT_FA: Record<string, string> = {
  all: "همهٔ دسته‌ها",
  vocabulary: "واژگان",
  grammar: "گرامر",
};

const DIFF_FA: Record<string, string> = { easy: "آسان", normal: "عادی", hard: "سخت" };

const FPS_SCOPE_FA: Record<string, string> = {
  word: "شکار واژه",
  grammar: "سد گرامری",
  listen: "شنیداری",
  chain: "جملهٔ زنجیره",
  "synonym-clash": "نبرد مترادف",
  "spelling-sniper": "تک‌تیرانداز املا",
  "dialogue-reflex": "واکنش مکالمه",
  "rapid-fire": "آتش سریع",
};

const BOOK_FA: Record<string, string> = Object.fromEntries(
  BOOKS.map((book) => [book.id, book.id.startsWith("grade-") ? book.gradeLabel : book.title]),
);

const OPPONENT_FA: Record<string, string> = {
  bot: "مقابل ربات",
  local: "دونفره محلی",
  human: "دونفره",
  online: "آنلاین",
};

function formatLessonToken(token: string): string {
  if (token === "all" || token === "0") return "همهٔ درس‌ها";
  const prefixed = token.match(/^lesson-(\d+)$/);
  if (prefixed) return `درس ${faNum(Number(prefixed[1]))}`;
  const n = Number(token);
  if (token !== "" && Number.isInteger(n) && n > 0) return `درس ${faNum(n)}`;
  return token;
}

export function prettyLevel(raw: string): string {
  const clean = (raw ?? "").trim();
  if (!clean) return "نامشخص";
  if (clean === "all") return "همهٔ درس‌ها";
  if (clean === "daily") return "چالش روزانه";
  if (/^lesson-\d+$/.test(clean)) return formatLessonToken(clean);

  const stage = clean.match(/^stage:(\d+)$/);
  if (stage) return `مرحلهٔ ${faNum(Number(stage[1]))}`;

  const playersBot = clean.match(/^players:(\d+)\+bot$/);
  if (playersBot) return `${faNum(Number(playersBot[1]))} نفره · با ربات`;

  const players = clean.match(/^players:(\d+)$/);
  if (players) return `${faNum(Number(players[1]))} نفره`;

  const endless = clean.match(/^endless:(\d+)$/);
  if (endless) return `بی‌پایان · ${faNum(Number(endless[1]))} حرفی`;

  const rounds = clean.match(/^rounds:(\d+)(?::([a-z0-9-]+))?$/);
  if (rounds) {
    const opp = rounds[2] ? ` · ${OPPONENT_FA[rounds[2]] ?? rounds[2]}` : "";
    return `${faNum(Number(rounds[1]))} راند${opp}`;
  }

  const fps = clean.match(
    /^(word|grammar|listen|chain|synonym-clash|spelling-sniper|dialogue-reflex|rapid-fire)(-tap)?:(easy|normal|hard|high|low)$/,
  );
  if (fps) {
    const mode = FPS_SCOPE_FA[fps[1]] ?? fps[1];
    const tap = fps[2] ? " · لمسی" : "";
    const tag =
      fps[3] === "high"
        ? "کیفیت عادی"
        : fps[3] === "low"
          ? "کیفیت سبک"
          : `درجهٔ ${DIFF_FA[fps[3]] ?? fps[3]}`;
    return `${mode}${tap} · ${tag}`;
  }

  const parts = clean.split(":");
  if (parts.length === 2 && BOOK_FA[parts[0]]) {
    return `${BOOK_FA[parts[0]]} · ${formatLessonToken(parts[1])}`;
  }
  if (parts.length >= 3) {
    const [lesson, cat, dur, diff] = parts;
    const l = formatLessonToken(lesson);
    const c = CAT_FA[cat] ?? cat;
    const durNum = Number(dur);
    const d =
      dur === "endless"
        ? "بی‌پایان"
        : dur !== "" && Number.isFinite(durNum)
          ? `${faNum(durNum)} ثانیه`
          : DIFF_FA[dur] ?? dur;
    const x = diff ? ` · ${DIFF_FA[diff] ?? diff}` : "";
    return `${l} · ${c} · ${d}${x}`;
  }

  return clean;
}

export function faDay(iso: string): string {
  try {
    return new Date(`${iso}T00:00:00`).toLocaleDateString("fa-IR", {
      day: "numeric",
      month: "short",
    });
  } catch {
    return iso;
  }
}

export function fmtDuration(sec: number): string {
  if (sec < 60) return `${faNum(sec)} ثانیه`;
  const m = Math.floor(sec / 60);
  const r = String(sec % 60).padStart(2, "0");
  return `${faNum(m)}:${faNum(r)}`;
}
