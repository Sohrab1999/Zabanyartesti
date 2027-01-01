import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { parseTeacherReply } from "../components/book/ai/teacher-output-parser";
import { buildSpans, MAX_WORDS, MIN_WORDS } from "../components/book/ai/use-story-maker";
import {
  appendStoryArchive,
  appendTeacherArchive,
  clearLastErrorAnalysis,
  clearStoryArchive,
  clearTeacherArchive,
  readLastErrorAnalysis,
  readStoryArchive,
  readTeacherArchive,
  writeLastErrorAnalysis,
} from "../components/book/ai/tutor-storage";

const SRC_ROOT = path.join(process.cwd(), "src");
const readSrc = (rel: string) => fs.readFileSync(path.join(SRC_ROOT, rel), "utf8");
const countLines = (rel: string) => readSrc(rel).split("\n").length;

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() { return store.size; },
    clear() { store.clear(); },
    getItem(key: string) { return store.get(key) ?? null; },
    key(i: number) { return Array.from(store.keys())[i] ?? null; },
    removeItem(key: string) { store.delete(key); },
    setItem(key: string, value: string) { store.set(key, value); },
  };
}

test("Phase 4-1: parseTeacherReply extracts mainPoint, English/Persian examples, and goldenTip", () => {
  const sample = [
    "نکتهٔ اصلی: برای بیان تصمیم‌های آینده از will یا be going to استفاده می‌کنیم.",
    "مثال‌ها:",
    "۱) We will protect endangered animals. — (ما از حیوانات در معرض خطر محافظت خواهیم کرد.)",
    "۲) They are going to visit the forest tomorrow. — (آن‌ها فردا از جنگل بازدید خواهند کرد.)",
    "نکتهٔ طلایی: بعد از will همیشه شکل سادهٔ فعل می‌آید.",
  ].join("\n");

  const parsed = parseTeacherReply(sample);
  assert.ok(parsed.mainPoint?.includes("will"));
  assert.equal(parsed.examples.length, 2);
  assert.equal(parsed.examples[0].en, "We will protect endangered animals.");
  assert.equal(parsed.examples[0].fa, "ما از حیوانات در معرض خطر محافظت خواهیم کرد.");
  assert.equal(parsed.examples[1].en, "They are going to visit the forest tomorrow.");
  assert.ok(parsed.goldenTip?.includes("شکل سادهٔ فعل"));

  const empty = parseTeacherReply("");
  assert.equal(empty.mainPoint, null);
  assert.deepEqual(empty.examples, []);
  assert.equal(empty.goldenTip, null);
});

test("Phase 4-2: story maker synchronizes MIN_WORDS=3, MAX_WORDS=12, and buildSpans highlights words", () => {
  assert.equal(MIN_WORDS, 3);
  assert.equal(MAX_WORDS, 12);
  const spans = buildSpans("We protect nature and wildlife today.", ["protect", "wildlife"]);
  assert.deepEqual(
    spans.filter((s) => s.hit).map((s) => s.text),
    ["protect", "wildlife"],
  );
});

test("Phase 4-1/4-2/4-3: teacher archive, story archive, and last error analysis persist per book", () => {
  const prevDesc = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", {
    value: createMemoryStorage(),
    configurable: true,
    writable: true,
  });
  try {
    appendTeacherArchive("vision-1", {
      id: "t1", topic: "will vs going to", words: ["future"], level: "A2",
      reply: "نکتهٔ اصلی: تست", createdAt: 1000,
    });
    assert.equal(readTeacherArchive("vision-1").length, 1);
    assert.equal(readTeacherArchive("vision-2").length, 0);
    clearTeacherArchive("vision-1");
    assert.equal(readTeacherArchive("vision-1").length, 0);

    appendStoryArchive("vision-1", {
      id: "s1", lesson: 1, words: ["forest", "nature", "future"],
      story: "We protect the forest and nature for our future.",
      question: "What do we protect?", options: ["Forest", "Cars", "Phones"], answer: 0,
      createdAt: 2000,
    });
    assert.equal(readStoryArchive("vision-1").length, 1);
    clearStoryArchive("vision-1");
    assert.equal(readStoryArchive("vision-1").length, 0);

    writeLastErrorAnalysis("vision-1", {
      pattern: "فعل بعد از did",
      summary: "پس از didn't شکل سادهٔ فعل می‌آید.",
      tip: "همیشه didn't + base verb",
      drill: [{ text: "She didn't ___ yesterday.", options: ["go", "went"], answer: 0, explain: "بعد از didn't فعل ساده می‌آید." }],
      updatedAt: 3000,
    });
    assert.equal(readLastErrorAnalysis("vision-1")?.pattern, "فعل بعد از did");
    assert.equal(readLastErrorAnalysis("vision-2"), null);
    clearLastErrorAnalysis("vision-1");
    assert.equal(readLastErrorAnalysis("vision-1"), null);
  } finally {
    if (prevDesc) Object.defineProperty(globalThis, "localStorage", prevDesc);
    else delete (globalThis as { localStorage?: Storage }).localStorage;
  }
});

test("Phase 4-4: DS_CLEAN_ZERO, ClickableEnText, dark highlight contrast, upgrade contracts, and strict line budgets", () => {
  const uiFiles = [
    "components/book/ai/teacher-panel.tsx",
    "components/book/ai/teacher-output-card.tsx",
    "components/book/ai/story-panel.tsx",
    "components/book/ai/story-reader-card.tsx",
    "components/book/ai/error-analysis-panel.tsx",
    "components/book/ai/error-drill-card.tsx",
  ];
  for (const rel of uiFiles) {
    const src = readSrc(rel);
    assert.ok(!src.includes("<Badge"), `${rel} must not use <Badge`);
    assert.ok(!src.includes("Sparkles"), `${rel} must not use Sparkles`);
    assert.ok(!src.includes("rounded-full"), `${rel} must not use rounded-full`);
    assert.ok(!src.includes("text-[10"), `${rel} must not use text-[10px]`);
  }

  const teacherCard = readSrc("components/book/ai/teacher-output-card.tsx");
  assert.ok(teacherCard.includes("ClickableEnText"));
  assert.ok(teacherCard.includes("SpeakButton"));
  assert.ok(teacherCard.includes("parseTeacherReply"));

  const storyCard = readSrc("components/book/ai/story-reader-card.tsx");
  assert.ok(storyCard.includes("ClickableEnText"));
  assert.ok(storyCard.includes("bg-amber-500/20 text-foreground underline decoration-amber-500/60"));
  assert.ok(readSrc("components/book/ai/story-panel.tsx").includes("پیشنهاد: ۶ تا ۱۰ واژه"));

  const errorPanel = readSrc("components/book/ai/error-analysis-panel.tsx");
  assert.ok(errorPanel.includes("ea.answered && ea.drillIdx < ea.drill.length"));
  assert.ok(errorPanel.includes("مشاهده نتیجه تمرین"));

  const drillCard = readSrc("components/book/ai/error-drill-card.tsx");
  assert.ok(drillCard.includes("ClickableEnText"));
  assert.ok(drillCard.includes("SpeakButton"));
  assert.ok(drillCard.includes("تمرین بیشتر در آزمون"));
  assert.ok(drillCard.includes("تکرار همین تمرین"));

  for (const hookRel of [
    "components/book/ai/use-teacher-panel.ts",
    "components/book/ai/use-story-maker.ts",
    "components/book/ai/use-error-analysis.ts",
  ]) {
    assert.ok(readSrc(hookRel).includes("notifyActivity()"), `${hookRel} must call notifyActivity()`);
  }

  const budgets: Array<[string, number]> = [
    ["components/book/ai/teacher-output-parser.ts", 120],
    ["components/book/ai/teacher-output-card.tsx", 150],
    ["components/book/ai/use-teacher-panel.ts", 175],
    ["components/book/ai/teacher-panel.tsx", 175],
    ["components/book/ai/story-reader-card.tsx", 160],
    ["components/book/ai/use-story-maker.ts", 175],
    ["components/book/ai/story-panel.tsx", 175],
    ["components/book/ai/error-drill-card.tsx", 160],
    ["components/book/ai/use-error-analysis.ts", 175],
    ["components/book/ai/error-analysis-panel.tsx", 175],
    ["lib/tutor-studio-v2-phase4.test.ts", 200],
  ];
  for (const [rel, max] of budgets) {
    assert.ok(countLines(rel) <= max, `${rel} has ${countLines(rel)} lines (limit ${max})`);
  }
});
