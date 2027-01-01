import test from "node:test";
import assert from "node:assert/strict";
import { applyGrade, newState, boxFromState, isLeech, mergeStates, DAY_MS, RELEARN_MS } from "./srs-engine";
import { BOOKS, getBookMeta, loadBookData } from "../data/books/registry";

test("BOOKS registry has all 11 active textbooks and loads Vision One data", async () => {
  assert.equal(BOOKS.length, 11);
  assert.equal(BOOKS.filter((b) => b.available).length, 11);
  const v1Meta = getBookMeta("vision-one");
  assert.ok(v1Meta);
  assert.equal(v1Meta.title, "ویژن وان");

  const v1Data = await loadBookData("vision-one");
  assert.ok(v1Data);
  assert.ok(v1Data.vocab.all.length > 0);
  assert.ok(v1Data.chapters.length > 0);
});

test("SRS engine grades cards and computes intervals accurately", () => {
  const now = 1_700_000_000_000;
  const s0 = newState(now);
  assert.equal(s0.reps, 0);
  assert.equal(boxFromState(s0), 0);

  // First good answer -> 1 day interval
  const s1 = applyGrade(s0, 2, now);
  assert.equal(s1.reps, 1);
  assert.equal(s1.interval, 1);
  assert.equal(s1.dueAt, now + DAY_MS);
  assert.equal(boxFromState(s1), 1);

  // Second good answer -> 3 days interval
  const s2 = applyGrade(s1, 2, now + DAY_MS);
  assert.equal(s2.reps, 2);
  assert.equal(s2.interval, 3);
  assert.equal(boxFromState(s2), 2);

  // Lapse (grade 0) -> resets streak and schedules 10m relearn
  const lapsed = applyGrade(s2, 0, now + 4 * DAY_MS);
  assert.equal(lapsed.streak, 0);
  assert.equal(lapsed.lapses, 1);
  assert.equal(lapsed.dueAt, now + 4 * DAY_MS + RELEARN_MS);
  assert.equal(isLeech(lapsed), false);
});

test("SRS mergeStates preserves higher reps and conservative ease", () => {
  const a = { ease: 2.5, interval: 1, reps: 2, lapses: 0, streak: 2, dueAt: 1000, lastGrade: 2 as const };
  const b = { ease: 2.1, interval: 3, reps: 4, lapses: 1, streak: 3, dueAt: 2000, lastGrade: 2 as const };
  const merged = mergeStates(a, b);
  assert.ok(merged);
  assert.equal(merged.reps, 4);
  assert.equal(merged.lapses, 1);
  assert.equal(merged.ease, 2.1);
});
