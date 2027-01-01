import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import type { VocabEntry } from "../data/types";
import {
  AI_QUOTA_LIMIT_HEADER,
  AI_QUOTA_REMAINING_HEADER,
} from "../components/book/ai/ai-pipeline";
import {
  getTutorQuotaSnapshot,
  recordTabQuotaFromResponse,
  resetTutorQuotaStore,
} from "../components/book/ai/ai-quota-store";
import {
  filterBookSelectorWords,
  resolveNextTabIndex,
} from "../components/book/ai/tutor-helpers";
import {
  MAX_CHAT_HISTORY,
  MAX_STORY_ARCHIVE,
  MAX_TEACHER_ARCHIVE,
  appendStoryArchive,
  appendTeacherArchive,
  clearFreeChatHistory,
  clearLastErrorAnalysis,
  clearPersonaHistory,
  clearStoryArchive,
  clearTeacherArchive,
  readActiveTutorTab,
  readFreeChatHistory,
  readLastErrorAnalysis,
  readPersonaHistory,
  readStoryArchive,
  readTeacherArchive,
  resolveInitialTutorTab,
  writeActiveTutorTab,
  writeFreeChatHistory,
  writeLastErrorAnalysis,
  writePersonaHistory,
} from "../components/book/ai/tutor-storage";

function withMockLocalStorage(fn: (store: Map<string, string>) => void, throwOnce = false) {
  const store = new Map<string, string>();
  let failedOnce = false;
  const mock: Storage = {
    get length() { return store.size; },
    key(i: number) { return Array.from(store.keys())[i] ?? null; },
    getItem(k: string) { return store.get(k) ?? null; },
    setItem(k: string, v: string) {
      if (throwOnce && !failedOnce) {
        failedOnce = true;
        throw new DOMException("QuotaExceededError");
      }
      store.set(k, String(v));
    },
    removeItem(k: string) { store.delete(k); },
    clear() { store.clear(); },
  };
  const prev = (globalThis as { localStorage?: Storage }).localStorage;
  Object.defineProperty(globalThis, "localStorage", { value: mock, configurable: true });
  try {
    fn(store);
  } finally {
    Object.defineProperty(globalThis, "localStorage", { value: prev, configurable: true });
  }
}

test("Phase 2-1: tutor-storage isolates books, enforces caps, prioritizes seed, and recovers from quota errors", () => {
  withMockLocalStorage(() => {
    assert.equal(readActiveTutorTab("grade-11"), "chat");
    writeActiveTutorTab("grade-11", "story");
    assert.equal(readActiveTutorTab("grade-11"), "story");
    assert.equal(readActiveTutorTab("vision-one"), "chat");
    assert.equal(resolveInitialTutorTab("grade-11", true), "chat");
    assert.equal(resolveInitialTutorTab("grade-11", false), "story");

    const manyMsgs = Array.from({ length: 30 }, (_, i) => ({
      role: (i % 2 === 0 ? "user" : "assistant") as "user" | "assistant",
      content: `msg-${i + 1}`,
    }));
    writeFreeChatHistory("grade-11", manyMsgs);
    const savedChat = readFreeChatHistory("grade-11");
    assert.equal(savedChat.length, MAX_CHAT_HISTORY);
    assert.equal(savedChat[0]?.content, "msg-11");
    assert.equal(savedChat[savedChat.length - 1]?.content, "msg-30");
    clearFreeChatHistory("grade-11");
    assert.deepEqual(readFreeChatHistory("grade-11"), []);

    writePersonaHistory("grade-11", "stranger", manyMsgs);
    assert.equal(readPersonaHistory("grade-11", "stranger").length, MAX_CHAT_HISTORY);
    clearPersonaHistory("grade-11", "stranger");
    assert.deepEqual(readPersonaHistory("grade-11", "stranger"), []);

    for (let i = 0; i < 9; i++) {
      appendTeacherArchive("grade-11", {
        id: `t-${i}`, topic: `Topic ${i}`, words: ["forest"], level: "A2", reply: "Reply", createdAt: i,
      });
      appendStoryArchive("grade-11", {
        id: `s-${i}`, lesson: 1, words: ["forest", "river", "sky"], story: "Story",
        question: "Q?", options: ["A", "B", "C", "D"], answer: 0, createdAt: i,
      });
    }
    assert.equal(readTeacherArchive("grade-11").length, MAX_TEACHER_ARCHIVE);
    assert.equal(readTeacherArchive("grade-11")[0]?.id, "t-8");
    assert.equal(readStoryArchive("grade-11").length, MAX_STORY_ARCHIVE);
    assert.equal(readStoryArchive("grade-11")[0]?.id, "s-8");
    clearTeacherArchive("grade-11");
    clearStoryArchive("grade-11");
    assert.deepEqual(readTeacherArchive("grade-11"), []);
    assert.deepEqual(readStoryArchive("grade-11"), []);

    writeLastErrorAnalysis("grade-11", {
      pattern: "Past tense", summary: "Summary", tip: "Tip", drill: [], updatedAt: 1,
    });
    assert.equal(readLastErrorAnalysis("grade-11")?.pattern, "Past tense");
    clearLastErrorAnalysis("grade-11");
    assert.equal(readLastErrorAnalysis("grade-11"), null);
  });

  withMockLocalStorage(() => {
    assert.equal(writeActiveTutorTab("grade-11", "persona"), true);
    assert.equal(readActiveTutorTab("grade-11"), "persona");
  }, true);
});

test("Phase 2-2 & 2-3: filterBookSelectorWords, WAI-ARIA RTL tab navigation, and live quota store", () => {
  const lesson1: VocabEntry[] = [
    { word: "protect", meaning: "محافظت کردن", lesson: 1, lessonLabel: "درس ۱" },
    { word: "forest", meaning: "جنگل", lesson: 1, lessonLabel: "درس ۱" },
  ];
  const allWords: VocabEntry[] = [
    ...lesson1,
    { word: "galaxy", meaning: "کهکشان", lesson: 2, lessonLabel: "درس ۲" },
    { word: "orbit", meaning: "مدار", lesson: 2, lessonLabel: "درس ۲" },
  ];

  assert.deepEqual(filterBookSelectorWords(lesson1, allWords, false, ["galaxy"], "").map((w) => w.word), ["protect", "forest"]);
  assert.deepEqual(filterBookSelectorWords(lesson1, allWords, true, ["galaxy", "protect"], "").map((w) => w.word), ["protect", "galaxy"]);
  assert.deepEqual(filterBookSelectorWords(lesson1, allWords, true, ["galaxy", "protect"], "کهکشان").map((w) => w.word), ["galaxy"]);
  assert.deepEqual(filterBookSelectorWords(lesson1, allWords, true, [], "").map((w) => w.word), []);

  assert.equal(resolveNextTabIndex(0, "ArrowLeft", 5), 1);
  assert.equal(resolveNextTabIndex(4, "ArrowLeft", 5), 0);
  assert.equal(resolveNextTabIndex(0, "ArrowRight", 5), 4);
  assert.equal(resolveNextTabIndex(3, "Home", 5), 0);
  assert.equal(resolveNextTabIndex(1, "End", 5), 4);
  assert.equal(resolveNextTabIndex(2, "Enter", 5), null);

  resetTutorQuotaStore();
  const res = new Response("{}", {
    headers: { [AI_QUOTA_REMAINING_HEADER]: "17", [AI_QUOTA_LIMIT_HEADER]: "20" },
  });
  recordTabQuotaFromResponse("story", res);
  assert.deepEqual(getTutorQuotaSnapshot().story, { remaining: 17, limit: 20 });
});

test("Phase 2-4: DS_CLEAN_ZERO audit and strict <= 200 line ceiling across all Phase 2 files", () => {
  const cleanUiFiles = [
    "src/components/book/tutor-view.tsx",
    "src/components/book/ai/tutor-workbench-aside.tsx",
    "src/components/book/ai/book-word-selector.tsx",
    "src/components/book/ai/word-selector-grid.tsx",
  ];
  for (const rel of cleanUiFiles) {
    const src = fs.readFileSync(path.join(process.cwd(), rel), "utf8");
    assert.equal(src.includes("<Badge"), false, `${rel} must not use <Badge>`);
    assert.equal(src.includes("Sparkles"), false, `${rel} must not use Sparkles`);
    assert.equal(src.includes("rounded-full"), false, `${rel} must not use rounded-full pills`);
    assert.equal(src.includes("<kbd"), false, `${rel} must not use decorative <kbd>`);
    assert.equal(src.includes("text-[10"), false, `${rel} must not use sub-11px text`);
  }

  const allPhase2Files = [
    ...cleanUiFiles,
    "src/lib/tutor-seed.ts",
    "src/components/book/ai/tutor-storage-types.ts",
    "src/components/book/ai/tutor-storage.ts",
    "src/components/book/ai/ai-quota-store.ts",
    "src/components/book/ai/tutor-tab-config.ts",
    "src/components/book/ai/tutor-helpers.ts",
    "src/components/book/ai/teacher-panel.tsx",
    "src/components/book/ai/story-panel.tsx",
    "src/components/book/ai/use-free-chat.ts",
    "src/components/book/ai/use-teacher-panel.ts",
    "src/components/book/ai/use-story-maker.ts",
    "src/components/book/ai/use-persona-chat.ts",
    "src/components/book/ai/use-error-analysis.ts",
    "src/lib/tutor-studio-v2-phase2.test.ts",
  ];
  for (const rel of allPhase2Files) {
    const lines = fs.readFileSync(path.join(process.cwd(), rel), "utf8").split("\n").length;
    assert.ok(lines <= 200, `Expected ${rel} <= 200 lines, got ${lines}`);
  }
});
