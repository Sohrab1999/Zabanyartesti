import test from "node:test";
import assert from "node:assert/strict";
import {
  initialsOf,
  isRoleUserLine,
  onceEnd,
  speakerNamesByParity,
  summarizeRoleplayResults,
} from "./roleplay-engine";

test("isRoleUserLine identifies user turns for Role A, Role B, and listen mode", () => {
  assert.equal(isRoleUserLine("A", 0), true);
  assert.equal(isRoleUserLine("A", 1), false);
  assert.equal(isRoleUserLine("B", 0), false);
  assert.equal(isRoleUserLine("B", 1), true);
  assert.equal(isRoleUserLine("listen", 0), false);
});

test("speakerNamesByParity and initialsOf format speaker labels properly", () => {
  const lines = [
    { speaker: "Mr. Kamali", en: "Hello", fa: "سلام" },
    { speaker: "Ali", en: "Hi", fa: "سلام" },
    { speaker: "Mr. Kamali", en: "How are you?", fa: "چطوری؟" },
  ];
  assert.equal(speakerNamesByParity(lines, 0), "Mr. Kamali");
  assert.equal(speakerNamesByParity(lines, 1), "Ali");
  assert.equal(initialsOf("Mr. Kamali"), "Ka");
});

test("summarizeRoleplayResults computes average, great/good counts, and skipped lines", () => {
  const summary = summarizeRoleplayResults(4, "A", [
    { score: 90, heard: "Hello" },
    null,
    null,
    null,
  ]);
  assert.equal(summary.userLineCount, 2);
  assert.equal(summary.scoredCount, 1);
  assert.equal(summary.avg, 90);
  assert.equal(summary.greatCount, 1);
  assert.equal(summary.goodCount, 0);
  assert.equal(summary.skipped, 1);
});

test("onceEnd invokes callback at most once", () => {
  let count = 0;
  const wrapped = onceEnd(() => {
    count += 1;
  });
  wrapped();
  wrapped();
  assert.equal(count, 1);
});
