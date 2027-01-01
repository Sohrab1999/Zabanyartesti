import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  normalizeChapterProgressState,
  getOrderedChapterSteps,
  computeChapterStepCompletion,
  findNextChapterStep,
  findAdjacentChapters,
  toggleStepInChapterMap,
} from "../components/book/chapter/chapter-progress";
import { resolveChapterTab } from "../components/book/chapter-view";
import type { ChapterMeta } from "../data/types";

const SAMPLE_CHAPTERS: ChapterMeta[] = [
  {
    id: 0,
    number: "مرور",
    title: "Review",
    titleFa: "مرور پایه",
    color: "amber",
    minutes: 20,
    quote: { en: "Start where you are.", fa: "از جایی که هستی شروع کن.", source: "Proverb" },
    grammarTopics: ["Pronouns"],
  },
  {
    id: 1,
    number: "درس ۱",
    title: "Saving Nature",
    titleFa: "حفظ طبیعت",
    color: "emerald",
    minutes: 45,
    quote: { en: "Nature is our home.", fa: "طبیعت خانه ماست.", source: "Vision 1" },
    grammarTopics: ["Future Will", "Be Going To"],
  },
  {
    id: 2,
    number: "درس ۲",
    title: "Wonders of Creation",
    titleFa: "شگفتی‌های آفرینش",
    color: "violet",
    minutes: 50,
    quote: { en: "Look deep into nature.", fa: "عمیق به طبیعت بنگر.", source: "Einstein" },
    grammarTopics: ["Adjectives", "Comparatives"],
  },
];

test("Phase 1 & 4: normalizeChapterProgressState and toggleStepInChapterMap manage step progress deterministically", () => {
  const norm = normalizeChapterProgressState({
    lastChapterId: 2,
    completedSteps: {
      "1": ["vocab", "reading", "invalid_step", "vocab"],
      "bad": ["vocab"],
    },
  });
  assert.equal(norm.lastChapterId, 2);
  assert.deepEqual(norm.completedSteps[1], ["vocab", "reading"]);
  assert.equal(norm.completedSteps[NaN], undefined);

  const step1 = toggleStepInChapterMap(norm.completedSteps, 1, "grammar");
  assert.deepEqual(step1[1], ["vocab", "reading", "grammar"]);

  const step2 = toggleStepInChapterMap(step1, 1, "reading");
  assert.deepEqual(step2[1], ["vocab", "grammar"]);
});

test("Phase 1, 2 & 4: getOrderedChapterSteps, computeChapterStepCompletion, and findNextChapterStep work accurately", () => {
  const fullSteps = getOrderedChapterSteps({ hasConversations: true, hasGrammar: true, hasQuiz: true });
  assert.deepEqual(
    fullSteps.map((s) => s.id),
    ["vocab", "conv", "reading", "grammar", "quiz"],
  );

  const reviewSteps = getOrderedChapterSteps({ hasConversations: false, hasGrammar: true, hasQuiz: false });
  assert.deepEqual(
    reviewSteps.map((s) => s.id),
    ["vocab", "reading", "grammar"],
  );

  const completion = computeChapterStepCompletion(
    1,
    { 1: ["vocab", "reading"] },
    fullSteps.map((s) => s.id),
  );
  assert.equal(completion.doneCount, 2);
  assert.equal(completion.totalCount, 5);
  assert.equal(completion.pct, 40);

  assert.equal(findNextChapterStep(fullSteps, "intro")?.id, "vocab");
  assert.equal(findNextChapterStep(fullSteps, "vocab")?.id, "conv");
  assert.equal(findNextChapterStep(fullSteps, "quiz"), null);
});

test("Phase 2 & 4: findAdjacentChapters and resolveChapterTab handle boundaries safely", () => {
  const adj0 = findAdjacentChapters(SAMPLE_CHAPTERS, 0);
  assert.equal(adj0.prev, null);
  assert.equal(adj0.next?.id, 1);

  const adj1 = findAdjacentChapters(SAMPLE_CHAPTERS, 1);
  assert.equal(adj1.prev?.id, 0);
  assert.equal(adj1.next?.id, 2);

  const adj2 = findAdjacentChapters(SAMPLE_CHAPTERS, 2);
  assert.equal(adj2.prev?.id, 1);
  assert.equal(adj2.next, null);

  assert.equal(resolveChapterTab("conv", { hasConversations: false, hasGrammar: true }), "intro");
  assert.equal(resolveChapterTab("grammar", { hasConversations: true, hasGrammar: false }), "intro");
  assert.equal(resolveChapterTab("reading", { hasConversations: false, hasGrammar: false }), "reading");
});

test("Phase 4: all Chapter Studio & Syllabus files strictly obey the <= 200 raw lines ceiling", () => {
  const files = [
    "src/components/book/chapter/chapter-progress.ts",
    "src/components/book/chapter/chapter-step-footer.tsx",
    "src/components/book/chapter/chapter-section-cards.tsx",
    "src/components/book/chapter-view.tsx",
    "src/components/book/contents-view.tsx",
    "src/components/book/contents-filter-bar.tsx",
  ];
  for (const rel of files) {
    const content = fs.readFileSync(path.join(process.cwd(), rel), "utf8");
    const lineCount = content.split("\n").length;
    assert.ok(lineCount <= 200, `${rel} exceeded 200 raw lines (${lineCount})`);
  }
});
