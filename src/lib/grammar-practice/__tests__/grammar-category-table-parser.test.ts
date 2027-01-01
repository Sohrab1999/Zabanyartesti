import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GRAMMAR_LESSON_LIST as G11_LESSONS } from "../../../data/grade-11/grammar";
import { GRAMMAR_LESSON_LIST as V1_LESSONS } from "../../../data/vision-one/grammar";
import {
  deriveShortCategoryLabel,
  parseCategoryGlossaryTable,
  parseGlossaryEntry,
} from "../../../components/book/grammar/grammar-category-table-parser";

test("parses g11-1-1 uncountable categories table losslessly (9 categories, 96 entries)", () => {
  const lesson = G11_LESSONS.find((item) => item.id === "g11-1-1");
  assert.ok(lesson);
  const tableBlock = lesson.blocks[8];
  assert.equal(tableBlock?.kind, "table");

  const parsed = parseCategoryGlossaryTable(tableBlock.headers, tableBlock.rows);
  assert.ok(parsed);
  assert.equal(parsed.length, 9);

  const totalEntries = parsed.reduce((acc, cat) => acc + cat.entries.length, 0);
  assert.equal(totalEntries, 96);

  assert.equal(parsed[0].indexLabel, "۱");
  assert.equal(parsed[0].shortLabel, "اسم‌های انتزاعی");
  assert.deepEqual(parsed[0].entries[0], { en: "interest", fa: "علاقه" });
  assert.deepEqual(parsed[0].entries[20], { en: "help", fa: "کمک" });

  assert.deepEqual(parsed[2].entries, [
    { en: "English" },
    { en: "French" },
    { en: "German" },
    { en: "Italian" },
    { en: "Japanese" },
    { en: "Spanish" },
  ]);

  assert.deepEqual(
    parsed[5].entries.find((e) => e.en === "dust"),
    { en: "dust", fa: "گرد و خاک" },
  );
  assert.deepEqual(
    parsed[7].entries.find((e) => e.en === "transportation"),
    { en: "transportation", fa: "حمل و نقل" },
  );
  assert.deepEqual(parsed[8].entries[0], { en: "thunder", fa: "رعد و برق" });

  for (const cat of parsed) {
    assert.ok(cat.shortLabel.length > 2 && cat.shortLabel.length <= 24);
  }
});

test("parses vision-one state verbs table cleanly (4 categories, 41 verbs)", () => {
  const lesson = V1_LESSONS.find((item) => item.id === "l3-g3");
  const tableBlock = lesson?.blocks[0];
  const parsed = parseCategoryGlossaryTable(tableBlock?.headers, tableBlock?.rows);

  assert.ok(parsed);
  assert.equal(parsed.length, 4);
  const totalVerbs = parsed.reduce((acc, cat) => acc + cat.entries.length, 0);
  assert.equal(totalVerbs, 41);
  assert.equal(parsed[1].entries.some((e) => e.en === "depend on"), true);
});

test("leaves standard non-glossary tables untouched (returns null)", () => {
  const g11First = G11_LESSONS.find((item) => item.id === "g11-1-1");
  assert.equal(parseCategoryGlossaryTable(g11First?.blocks[2].headers, g11First?.blocks[2].rows), null);
  assert.equal(parseCategoryGlossaryTable(g11First?.blocks[5].headers, g11First?.blocks[5].rows), null);

  const g11Perfect = G11_LESSONS.find((item) => item.id === "g11-2-1");
  assert.equal(parseCategoryGlossaryTable(g11Perfect?.blocks[8].headers, g11Perfect?.blocks[8].rows), null);
});

test("handles multi-word English entries and short label derivation edge cases", () => {
  assert.deepEqual(parseGlossaryEntry("depend on"), { en: "depend on" });
  assert.deepEqual(parseGlossaryEntry("toothpaste خمیر دندان"), {
    en: "toothpaste",
    fa: "خمیر دندان",
  });
  assert.equal(deriveShortCategoryLabel("ذرات، پودرها، غلات و دانه‌ها"), "ذرات و دانه‌ها");
});

test("keeps parser pure TypeScript and all glossary files within <= 190 raw-line ceiling", () => {
  const files = [
    "src/components/book/grammar/grammar-category-table-parser.ts",
    "src/components/book/grammar/grammar-category-entries-grid.tsx",
    "src/components/book/grammar/grammar-category-glossary.tsx",
    "src/components/book/grammar/grammar-block-renderer.tsx",
  ];
  for (const rel of files) {
    const content = fs.readFileSync(path.join(process.cwd(), rel), "utf8");
    const lines = content.split("\n").length;
    assert.ok(lines <= 190, `${rel} exceeded 190 lines (${lines})`);
  }
  const parserSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/book/grammar/grammar-category-table-parser.ts"),
    "utf8",
  );
  assert.equal(/from\s+["']react["']|window\.|document\./.test(parserSrc), false);
});
