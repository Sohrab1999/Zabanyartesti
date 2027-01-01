import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  extractDailyDate,
  formatCrosswordDailyShareSummary,
  formatDailyDateFa,
  getCrosswordDailyKey,
  isBetterCrosswordDailyRecord,
  loadCrosswordDailyRecord,
  saveCrosswordDailyAttempt,
  todayIsoDate,
  type DailyStorageLike,
} from "./daily-record";

const CW_DIR = path.resolve("src/components/book/games/crossword");

function makeMemoryStorage(): DailyStorageLike & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => { map.set(k, v); },
  };
}

describe("TASK-016: Daily Crossword record persistence, expiry, and spoiler-free share summary (MISS-002, GROW-001)", () => {
  it("stores per-book daily best records and auto-expires the next day", () => {
    const storage = makeMemoryStorage();
    const today = "2026-12-03";
    const tomorrow = "2026-12-04";

    const first = saveCrosswordDailyAttempt(
      "vision-one",
      { date: today, stars: 2, secs: 55, hints: 1, words: 6 },
      storage,
      1000,
    );
    assert.equal(first.isNewBest, true);
    assert.equal(first.record.secs, 55);

    const loadedToday = loadCrosswordDailyRecord("vision-one", today, storage);
    assert.deepEqual(loadedToday, first.record);
    assert.equal(loadCrosswordDailyRecord("vision-two", today, storage), null);

    // Auto-expires on the next day
    assert.equal(loadCrosswordDailyRecord("vision-one", tomorrow, storage), null);
    assert.notEqual(getCrosswordDailyKey("vision-one"), getCrosswordDailyKey("vision-two"));
  });

  it("ranks same-day records by stars desc, then hints asc, then time asc", () => {
    const storage = makeMemoryStorage();
    const date = "2026-12-03";

    const r1 = saveCrosswordDailyAttempt("vision-one", { date, stars: 2, secs: 40, hints: 1, words: 6 }, storage, 1);
    assert.equal(r1.isNewBest, true);

    // Worse stars does not beat existing record even if faster
    const r2 = saveCrosswordDailyAttempt("vision-one", { date, stars: 1, secs: 20, hints: 3, words: 6 }, storage, 2);
    assert.equal(r2.isNewBest, false);
    assert.equal(r2.record.stars, 2);

    // Same stars, fewer hints wins
    const r3 = saveCrosswordDailyAttempt("vision-one", { date, stars: 2, secs: 50, hints: 0, words: 6 }, storage, 3);
    assert.equal(r3.isNewBest, true);
    assert.equal(r3.record.hints, 0);

    // Higher stars always wins
    const r4 = saveCrosswordDailyAttempt("vision-one", { date, stars: 3, secs: 70, hints: 0, words: 6 }, storage, 4);
    assert.equal(r4.isNewBest, true);
    assert.equal(r4.record.stars, 3);

    // Same stars & hints, faster time wins
    const r5 = saveCrosswordDailyAttempt("vision-one", { date, stars: 3, secs: 32, hints: 0, words: 6 }, storage, 5);
    assert.equal(r5.isNewBest, true);
    assert.equal(r5.record.secs, 32);

    assert.equal(isBetterCrosswordDailyRecord({ date: "2026-12-04", stars: 1, secs: 99, hints: 5 }, r5.record), true);
  });

  it("extracts YYYY-MM-DD from dailySeed and formats Persian date without thousand separators", () => {
    assert.equal(extractDailyDate("vision-one:crossword:all:6:2026-12-03"), "2026-12-03");
    assert.equal(todayIsoDate(new Date(2026, 11, 3)), "2026-12-03");

    const faDate = formatDailyDateFa("2026-12-03");
    assert.equal(faDate, "۲۰۲۶-۱۲-۰۳");
    assert.doesNotMatch(faDate, /[,٬]/);
  });

  it("formats a spoiler-free share summary with Persian digits and zero emojis/dingbats", () => {
    const summary = formatCrosswordDailyShareSummary({
      date: "2026-12-03",
      stars: 3,
      secs: 65,
      hints: 0,
      words: 6,
      wrongChecked: 1,
    });
    assert.match(summary, /جدول کلمات متقاطع — چالش روزانه ۲۰۲۶-۱۲-۰۳/);
    assert.match(summary, /ستاره: ۳ از ۳ \| زمان: ۱:۰۵/);
    assert.match(summary, /واژه‌ها: ۶ \| راهنما: ۰ \| خطا: ۱/);
    assert.doesNotMatch(summary, /[,٬]/);
    assert.doesNotMatch(summary, /[\p{Extended_Pictographic}\u2600-\u27BF]/gu);
  });

  it("renders <bdi dir=\"ltr\"> for daily dates in DailyShareCard and SetupPanel with DS_CLEAN_ZERO hygiene", () => {
    const shareSrc = fs.readFileSync(path.join(CW_DIR, "daily-share-card.tsx"), "utf8");
    const setupSrc = fs.readFileSync(path.join(CW_DIR, "setup-panel.tsx"), "utf8");
    const doneSrc = fs.readFileSync(path.join(CW_DIR, "done-view.tsx"), "utf8");

    assert.match(shareSrc, /<bdi\s+dir="ltr"/);
    assert.match(shareSrc, /toast\.success/);
    assert.doesNotMatch(shareSrc, /<Badge\b/);
    assert.doesNotMatch(shareSrc, /text-\[(?:9|10|11)px\]/);

    assert.match(setupSrc, /<bdi\s+dir="ltr"/);
    assert.match(setupSrc, /data-cw-daily-status/);
    assert.match(doneSrc, /<DailyShareCard\b/);
  });
});
