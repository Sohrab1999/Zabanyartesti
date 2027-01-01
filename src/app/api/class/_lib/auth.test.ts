import test from "node:test";
import assert from "node:assert/strict";
import { verifyTeacherKey } from "./auth";

test("verifyTeacherKey returns true for matching valid teacher keys (with or without outer whitespace)", () => {
  const key = "550e8400-e29b-41d4-a716-446655440000";
  assert.equal(verifyTeacherKey(key, key), true);
  assert.equal(verifyTeacherKey(`  ${key} \n`, key), true);
});

test("verifyTeacherKey returns false for mismatched keys of same or different lengths without throwing", () => {
  const expected = "550e8400-e29b-41d4-a716-446655440000";
  const wrongSameLen = "550e8400-e29b-41d4-a716-446655440001";
  const wrongShort = "short-key-123";
  const wrongUnicode = "کلید-معلم-آزمایشی-۱۲۳۴۵۶";

  assert.equal(verifyTeacherKey(wrongSameLen, expected), false);
  assert.equal(verifyTeacherKey(wrongShort, expected), false);
  assert.equal(verifyTeacherKey(wrongUnicode, expected), false);
});

test("verifyTeacherKey rejects empty, too-short, too-long, or non-string inputs", () => {
  const expected = "550e8400-e29b-41d4-a716-446655440000";
  assert.equal(verifyTeacherKey("", expected), false);
  assert.equal(verifyTeacherKey("1234567", expected), false);
  assert.equal(verifyTeacherKey("a".repeat(65), expected), false);
  assert.equal(verifyTeacherKey(null, expected), false);
  assert.equal(verifyTeacherKey(undefined, expected), false);
  assert.equal(verifyTeacherKey(expected, ""), false);
});
