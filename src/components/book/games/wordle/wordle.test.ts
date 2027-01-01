import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { hashStr, judgeVerdicts, shiftDate, starsFor, todayKey } from "./helpers";

describe("wordle two-pass duplicate letter evaluation (judgeVerdicts)", () => {
  it("evaluates all correct letters as correct", () => {
    assert.deepEqual(judgeVerdicts("plant", "plant", 5), [
      "correct",
      "correct",
      "correct",
      "correct",
      "correct",
    ]);
  });

  it("handles classic duplicate letter case: answer 'speed' vs guess 'erase'", () => {
    assert.deepEqual(judgeVerdicts("erase", "speed", 5), [
      "present",
      "absent",
      "absent",
      "present",
      "present",
    ]);
  });

  it("prioritizes exact matches over earlier duplicate letters: answer 'skill' vs guess 'lulls'", () => {
    assert.deepEqual(judgeVerdicts("lulls", "skill", 5), [
      "present",
      "absent",
      "absent",
      "correct",
      "present",
    ]);
  });

  it("supports 4-letter and 6-letter words accurately", () => {
    assert.deepEqual(judgeVerdicts("book", "cool", 4), ["absent", "correct", "correct", "absent"]);
    assert.deepEqual(judgeVerdicts("planet", "plants", 6), [
      "correct",
      "correct",
      "correct",
      "correct",
      "absent",
      "present",
    ]);
  });
});

describe("wordle daily seed & stars helpers", () => {
  it("produces deterministic non-negative hash values", () => {
    const h1 = hashStr("vision1:2026-11-10");
    const h2 = hashStr("vision1:2026-11-10");
    const h3 = hashStr("vision1:2026-11-11");
    assert.equal(h1, h2);
    assert.ok(h1 >= 0);
    assert.notEqual(h1, h3);
  });

  it("shifts YYYY-MM-DD dates across month boundaries", () => {
    assert.equal(shiftDate("2026-03-01", -1), "2026-02-28");
    assert.equal(shiftDate("2026-12-31", 1), "2027-01-01");
    assert.match(todayKey(), /^\d{4}-\d{2}-\d{2}$/);
  });

  it("computes stars based on win and rows used", () => {
    assert.equal(starsFor(true, 2), 3);
    assert.equal(starsFor(true, 4), 2);
    assert.equal(starsFor(true, 6), 1);
    assert.equal(starsFor(false, 6), 1);
  });
});
