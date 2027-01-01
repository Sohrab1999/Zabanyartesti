import { NextResponse } from "next/server";
import { BOOKS, loadBookData } from "@/data/books/registry";
import { db, ensureSqliteWalMode } from "@/lib/db";
import {
  applyGrade,
  newState,
  MIN_EASE,
  MAX_INTERVAL_DAYS,
  type SrsGrade,
  type SrsState,
} from "@/lib/srs-engine";
import { levelInfo } from "@/lib/xp-math";

export const dynamic = "force-dynamic";

interface HealthCheck {
  name: string;
  pass: boolean;
  detail?: string;
}

const EASE_MAX = 3.5;
const EPS = 1e-9;

let cachedCatalogStats: { seedQuestions: number; richBooksCount: number } | null = null;
let inflightCatalogStats: Promise<{ seedQuestions: number; richBooksCount: number }> | null = null;

async function computeCatalogStats(): Promise<{ seedQuestions: number; richBooksCount: number }> {
  if (cachedCatalogStats !== null) return cachedCatalogStats;
  if (inflightCatalogStats) return inflightCatalogStats;

  inflightCatalogStats = Promise.all(BOOKS.map((meta) => loadBookData(meta.id))).then((loaded) => {
    let seedQuestions = 0;
    let richBooksCount = 0;
    for (const book of loaded) {
      if (!book) continue;
      seedQuestions += book.quiz.seed.length ?? 0;
      const hasRichSections =
        (book.dictionary?.length ?? 0) > 0 &&
        (book.conversations?.length ?? 0) > 0 &&
        (book.grammar?.lessons?.length ?? 0) > 0 &&
        (book.verbs?.length ?? 0) > 0;
      if (hasRichSections) richBooksCount += 1;
    }
    cachedCatalogStats = { seedQuestions, richBooksCount };
    return cachedCatalogStats;
  }).finally(() => {
    inflightCatalogStats = null;
  });

  return inflightCatalogStats;
}

async function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      p,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("timeout")), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function checkSrs(): Promise<HealthCheck> {
  try {
    const now = Date.now();
    let st: SrsState | undefined = undefined;
    let prev = -1;
    for (let i = 0; i < 14; i++) {
      st = applyGrade(st, 2, now);
      if (!(st.interval >= 0) || st.interval < prev - EPS) {
        return { name: "srs-interval-monotonic", pass: false, detail: `interval جاافتاد: ${st.interval}` };
      }
      if (st.interval > MAX_INTERVAL_DAYS + EPS) {
        return { name: "srs-interval-monotonic", pass: false, detail: `interval از سقف گذشت: ${st.interval}` };
      }
      if (st.ease < MIN_EASE - EPS || st.ease > EASE_MAX + EPS) {
        return { name: "srs-interval-monotonic", pass: false, detail: `ease خارج از بازه: ${st.ease}` };
      }
      prev = st.interval;
    }

    const mature: SrsState = { ...newState(now), interval: 10, ease: 2.5, reps: 5, streak: 5 };
    for (const g of [0, 1, 2] as SrsGrade[]) {
      const next = applyGrade(mature, g, now);
      if (!(next.interval >= 0) || next.interval > MAX_INTERVAL_DAYS + EPS) {
        return { name: "srs-interval-monotonic", pass: false, detail: `grade=${g} interval=${next.interval}` };
      }
      if (next.ease < MIN_EASE - EPS || next.ease > EASE_MAX + EPS) {
        return { name: "srs-interval-monotonic", pass: false, detail: `grade=${g} ease=${next.ease}` };
      }
    }
    return { name: "srs-interval-monotonic", pass: true };
  } catch (e) {
    return { name: "srs-interval-monotonic", pass: false, detail: e instanceof Error ? e.message : "خطا" };
  }
}

async function checkXp(): Promise<HealthCheck> {
  try {
    if (levelInfo(0).level !== 1) return { name: "xp-level-boundaries", pass: false, detail: "xp=0 باید سطح ۱ باشد" };
    if (levelInfo(80).level !== 2) return { name: "xp-level-boundaries", pass: false, detail: "xp=80 باید مرز سطح ۲ باشد" };
    if (levelInfo(-50).level !== 1) return { name: "xp-level-boundaries", pass: false, detail: "xp منفی باید سطح ۱ بماند" };
    if (levelInfo(Number.NaN).level !== 1) return { name: "xp-level-boundaries", pass: false, detail: "NaN باید سطح ۱ بدهد" };
    const big = levelInfo(1_000_000).level;
    if (!Number.isFinite(big) || big <= 1) return { name: "xp-level-boundaries", pass: false, detail: `سطح xp بزرگ نامعتبر: ${big}` };
    for (const xp of [0, 1, 79, 80, 250, 9999]) {
      const info = levelInfo(xp);
      if (info.need < 80) return { name: "xp-level-boundaries", pass: false, detail: `xp=${xp} need=${info.need}` };
      if (xp > 0 && info.inLevel < 0) return { name: "xp-level-boundaries", pass: false, detail: `xp=${xp} inLevel=${info.inLevel}` };
    }
    return { name: "xp-level-boundaries", pass: true };
  } catch (e) {
    return { name: "xp-level-boundaries", pass: false, detail: e instanceof Error ? e.message : "خطا" };
  }
}

async function checkDbAndWal(): Promise<{
  dbCheck: HealthCheck; walCheck: HealthCheck; journalMode: string; busyTimeout: number; dbQuestions: number;
}> {
  try {
    const [, walInfo, dbQuestions] = await withTimeout(
      Promise.all([db.user.count(), ensureSqliteWalMode(db), db.question.count()]),
      3000,
    );
    const walOk = walInfo.journalMode === "wal" && walInfo.busyTimeout >= 5000;
    return {
      dbCheck: { name: "db-ok", pass: true },
      walCheck: { name: "sqlite-wal", pass: walOk, detail: `${walInfo.journalMode} (busy_timeout=${walInfo.busyTimeout}ms)` },
      journalMode: walInfo.journalMode, busyTimeout: walInfo.busyTimeout, dbQuestions,
    };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "خطای دیتابیس";
    return {
      dbCheck: { name: "db-ok", pass: false, detail: msg },
      walCheck: { name: "sqlite-wal", pass: false, detail: msg },
      journalMode: "unknown", busyTimeout: 0, dbQuestions: 0,
    };
  }
}

export async function GET() {
  const [srsCheck, xpCheck, dbWal, catalogStats] = await Promise.all([
    checkSrs(),
    checkXp(),
    checkDbAndWal(),
    computeCatalogStats(),
  ]);

  const booksCount = BOOKS.length;
  const questionsCount = Math.max(catalogStats.seedQuestions, dbWal.dbQuestions);
  const catalogCheck: HealthCheck = {
    name: "books-catalog",
    pass: booksCount === 11 && questionsCount >= 2598,
    detail: `${booksCount} books / ${questionsCount} questions`,
  };
  const richnessCheck: HealthCheck = {
    name: "books-richness-11",
    pass: catalogStats.richBooksCount === 11,
    detail: `${catalogStats.richBooksCount}/11 books with dictionary, conversations, grammar & verbs`,
  };

  const checks: HealthCheck[] = [
    srsCheck, xpCheck, dbWal.dbCheck, dbWal.walCheck, catalogCheck, richnessCheck,
  ];
  const ok = checks.every((c) => c.pass);

  return NextResponse.json({
    ok,
    status: ok ? "healthy" : "degraded",
    sqliteWal: {
      enabled: dbWal.walCheck.pass,
      journalMode: dbWal.journalMode,
      busyTimeout: dbWal.busyTimeout,
    },
    catalog: {
      books: booksCount,
      richBooks: catalogStats.richBooksCount,
      questions: questionsCount,
      dbQuestions: dbWal.dbQuestions,
    },
    checks,
  });
}
