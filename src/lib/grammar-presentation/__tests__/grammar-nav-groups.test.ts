import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import type { GrammarLesson } from "@/data/types";
import {
  buildLessonOrderMap,
  computeGrammarMasteryStats,
  formatGrammarLessonGroupLabel,
  groupGrammarLessons,
} from "@/components/book/grammar/nav/grammar-lesson-groups";

const SAMPLE_LESSONS: GrammarLesson[] = [
  { id: "r1", lesson: 0, title: "Review 1", titleFa: "مرور پایه", summary: "", blocks: [] },
  { id: "l1-a", lesson: 1, title: "Nouns", titleFa: "اسامی", summary: "", blocks: [] },
  { id: "l1-b", lesson: 1, title: "Quantifiers", titleFa: "کمیت‌ها", summary: "", blocks: [] },
  { id: "l2-a", lesson: 2, title: "Present Perfect", titleFa: "حال کامل", summary: "", blocks: [] },
];

test("Phase 4: groupGrammarLessons groups by lesson number with proper Persian labels", () => {
  const groups = groupGrammarLessons(SAMPLE_LESSONS);
  assert.equal(groups.length, 3);
  assert.equal(groups[0]?.label, "پایه ۷ تا ۹");
  assert.equal(groups[0]?.items.length, 1);
  assert.equal(groups[1]?.label, formatGrammarLessonGroupLabel(1));
  assert.deepEqual(groups[1]?.items.map((x) => x.id), ["l1-a", "l1-b"]);
  assert.equal(groups[2]?.items.length, 1);
});

test("Phase 4: buildLessonOrderMap and computeGrammarMasteryStats separate study from practice", () => {
  const order = buildLessonOrderMap(SAMPLE_LESSONS);
  assert.deepEqual(order.get("l1-a"), { index: 1, total: 2 });
  assert.deepEqual(order.get("l1-b"), { index: 2, total: 2 });
  assert.deepEqual(order.get("l2-a"), { index: 1, total: 1 });

  const stats = computeGrammarMasteryStats(
    SAMPLE_LESSONS,
    new Set(["r1", "l1-a", "l2-a"]),
    new Set(["l1-a"]),
  );
  assert.equal(stats.total, 4);
  assert.equal(stats.studiedCount, 3);
  assert.equal(stats.practicedCount, 1);
  assert.equal(stats.studiedPct, 75);
  assert.equal(stats.practicedPct, 25);
});

test("Phase 4: all new/edited navigation files respect <= 200 line cap and retire Accordion/Toolbar", () => {
  const files = [
    "src/components/book/grammar/nav/grammar-lesson-groups.ts",
    "src/components/book/grammar/nav/grammar-topic-group-list.tsx",
    "src/components/book/grammar/nav/grammar-sidebar-nav.tsx",
    "src/components/book/grammar/nav/grammar-mobile-topic-bar.tsx",
    "src/components/book/grammar/nav/grammar-mobile-topic-sheet.tsx",
    "src/components/book/grammar/nav/grammar-chapter-tabs.tsx",
    "src/components/book/grammar-library.tsx",
    "src/components/book/grammar-view.tsx",
    "src/components/book/grammar/grammar-topic-card.tsx",
  ];

  for (const rel of files) {
    const abs = path.join(process.cwd(), rel);
    const lines = fs.readFileSync(abs, "utf8").split("\n").length;
    assert.ok(lines <= 200, `${rel} has ${lines} lines (exceeds 200 line cap)`);
  }

  const libSrc = fs.readFileSync(path.join(process.cwd(), "src/components/book/grammar-library.tsx"), "utf8");
  assert.equal(libSrc.includes("Accordion"), false, "grammar-library.tsx must no longer render Accordion");
  assert.equal(libSrc.includes("GrammarToolbar"), false, "grammar-library.tsx must no longer use GrammarToolbar");
  assert.ok(libSrc.includes("useCrossBookJumpEffect"), "grammar-library.tsx must preserve cross-book jump");
  assert.equal(
    fs.existsSync(path.join(process.cwd(), "src/components/book/grammar/grammar-toolbar.tsx")),
    false,
    "retired grammar-toolbar.tsx should be removed",
  );
});
