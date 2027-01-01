import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fastSuggestDictionaryWords } from "./fast-suggest-index";
import { listLocalUniversalEntries, lookupLocalUniversalEntry, resetLocalUniversalIndexCache } from "./local-aggregator";
import { CURATED_MEANING_FA_FIXES, MISSING_MEANING_FA_BACKFILL, sanitizeMeaningFa } from "./meaning-hygiene";
import { isMissingPos, resolveMissingPos } from "./pos-backfill";

const CORRUPTED_PATTERNS = [
  /آینه:/,
  /ریل اطلاعی/,
  /خلاق المعمار/,
  /خرد:\s*جرم/,
  /خون درجه/,
  /ساطور/,
  /منظقه/,
  /رازه‌ای/,
  /زن پدر/,
  /ماضی نقلی/,
  /به انگلیسی/,
  /postage/i,
  /langue/i,
  /\(\(/,
  /\)\)/,
];

test("Gen 5 Phase 1 — صفر مدخل بدون معنی فارسی و صفر مدخل بدون POS در کل ۱۱ کتاب", async () => {
  resetLocalUniversalIndexCache();
  const entries = await listLocalUniversalEntries();
  assert.ok(entries.length >= 4500, `Expected >= 4500 entries, got ${entries.length}`);

  const missingFa = entries.filter((e) => !e.senses[0]?.meaningFa?.trim()).map((e) => e.headword);
  assert.deepEqual(missingFa, [], `Entries still missing Persian meaning: ${missingFa.join(", ")}`);

  const missingPos = entries
    .filter((e) => e.senses.some((s) => isMissingPos(s.pos)))
    .map((e) => `${e.headword}:${e.senses.map((s) => s.pos).join("/")}`);
  assert.deepEqual(missingPos, [], `Entries still missing POS: ${missingPos.slice(0, 10).join(", ")}`);
});

test("Gen 5 Phase 1 — صفر خطای OCR/ترجمهٔ آلوده و صفر پرانتز نامتوازن در معانی فارسی", async () => {
  const entries = await listLocalUniversalEntries();
  const violations: string[] = [];

  for (const e of entries) {
    for (const s of e.senses) {
      const fa = s.meaningFa ?? "";
      if (!fa) continue;
      for (const re of CORRUPTED_PATTERNS) {
        if (re.test(fa)) violations.push(`${e.headword} matches ${re}: ${fa}`);
      }
      const opens = (fa.match(/\(/g) ?? []).length;
      const closes = (fa.match(/\)/g) ?? []).length;
      if (opens !== closes) violations.push(`${e.headword} unbalanced parens: ${fa}`);
    }
  }
  assert.deepEqual(violations, [], `Found corrupted meanings:\n${violations.slice(0, 10).join("\n")}`);

  const funny = await lookupLocalUniversalEntry("funny");
  assert.ok(funny && !funny.senses[0]!.meaningFa.includes("مزاحم"), `funny meaning should be clean: ${funny?.senses[0]?.meaningFa}`);

  const exam = await lookupLocalUniversalEntry("exam");
  assert.ok(exam && exam.senses[0]!.meaningFa.includes("امتحان"), `exam should have Persian meaning: ${exam?.senses[0]?.meaningFa}`);

  const child = await lookupLocalUniversalEntry("child");
  assert.ok(child && child.senses[0]!.meaningFa.includes("جمع: children"));
});

test("Gen 5 Phase 1 — پیشنهاددهندهٔ سریع (fast-suggest) و ماژول‌های hygiene زیر سقف ۲۰۰ خط", async () => {
  const suggestions = await fastSuggestDictionaryWords("funny", 5);
  const hit = suggestions.find((s) => s.headword === "funny");
  assert.ok(hit && !hit.meaningFa.includes("مزاحم"), `fast-suggest funny should be clean: ${hit?.meaningFa}`);

  assert.equal(sanitizeMeaningFa("half", "نصف، نصف (جمع آن: halves)"), CURATED_MEANING_FA_FIXES.half);
  assert.equal(sanitizeMeaningFa("exam", ""), MISSING_MEANING_FA_BACKFILL.exam);
  assert.equal(resolveMissingPos("sandals", "word"), "n.");
  assert.equal(resolveMissingPos("might", ""), "modal v.");

  const files = [
    "src/lib/dictionary/meaning-hygiene.ts",
    "src/lib/dictionary/pos-backfill.ts",
    "src/lib/dictionary/local-aggregator-enrich.ts",
    "src/lib/dictionary/book-dict-fallback.ts",
    "src/lib/dictionary/fast-suggest-index.ts",
  ];
  for (const rel of files) {
    const lines = fs.readFileSync(path.join(process.cwd(), rel), "utf8").split("\n").length;
    assert.ok(lines <= 200, `${rel} exceeded 200 lines (${lines})`);
  }
});
