/**
 * مدل‌ها و قراردادهای دادهٔ زیرساخت KPI داشبورد بازی‌ها (`docs/games-kpi.md`).
 * تفکیک‌شده در فاز ۳ نقشهٔ راه جامع برای رعایت اصل تک‌مسئولیتی و سقف ۲۰۰ خط.
 */

export interface ClientLogEvent {
  t?: string;
  route?: string;
  event?: string;
  message?: string;
  requestId?: string;
  extra?: {
    game?: string;
    book?: string;
    level?: string;
    duration?: string;
    reason?: string;
    wrong?: string;
  };
}

/** رویداد پارس‌شده به همراه برچسب زمانی عددی (epoch ms) برای فیلتر سریع در کش حافظه */
export interface ParsedClientLogEvent {
  ts: number;
  event: ClientLogEvent;
}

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

/** K3 به تفکیک سطح/اسکوپ — فقط رویدادهای دارای `extra.level` */
export interface KpiLevelRow {
  level: string;
  seeds: number;
  wrongSum: number;
}

export interface KpiAggregate {
  generatedAt: string;
  windowDays: number;
  since: string;
  /** K1 — بازگشت روزانه */
  k1: { sessionsByDay: DayCount[]; totalStarts: number };
  /** K2 — تکمیل جلسه */
  k2: {
    starts: number;
    ends: number;
    abandons: number;
    abandonRatio: number | null;
    medianDurationSec: number | null;
  };
  /** K3 — حلقهٔ یادگیری (رویداد `game_srs_seed`) */
  k3: { seedEvents: number; wrongSum: number; byLevel: KpiLevelRow[] };
  perGame: GameRow[];
}
