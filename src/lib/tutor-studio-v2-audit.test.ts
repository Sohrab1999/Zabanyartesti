import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { buildGeminiRequest } from "./zai-contents";
import { parseCoachMessage } from "../components/book/ai/chat-message-parser";
import { enLineOf, PERSONAS } from "../components/book/ai/persona-catalog";
import { parseTeacherReply } from "../components/book/ai/teacher-output-parser";
import {
  buildContextualStarters,
  extractEnglishForSpeech,
  filterLessonWords,
  pickRandomLessonWords,
} from "../components/book/ai/tutor-helpers";
import { isValidAnalysis, isValidMistakeQuestionId } from "../components/book/ai/use-error-analysis";
import { buildSpans, MAX_WORDS as STORY_MAX_WORDS, MIN_WORDS as STORY_MIN_WORDS } from "../components/book/ai/use-story-maker";
import {
  DEFAULT_COLLOCATION_TOPICS,
  DEFAULT_STORY_GRAMMAR_TOPICS,
  MAX_WORDS as TEACHER_MAX_WORDS,
  resolveDefaultLesson,
  resolveGrammarTopics,
} from "../components/book/ai/use-teacher-panel";

function readRel(rel: string): string {
  return fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
}

function listAiDirFiles(): string[] {
  const dir = path.resolve(process.cwd(), "src/components/book/ai");
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isFile() && /\.(ts|tsx)$/.test(d.name))
    .map((d) => `src/components/book/ai/${d.name}`)
    .sort();
}

test("Phase 5-1a: DS_CLEAN_ZERO audit across all AI Tutor Studio v2 UI components", () => {
  const uiFiles = [
    ...listAiDirFiles().filter((f) => f.endsWith(".tsx")),
    "src/components/book/tutor-view.tsx",
  ];
  assert.ok(uiFiles.length >= 14, `Expected >= 14 studio UI files, found ${uiFiles.length}`);

  const forbiddenPatterns: Array<{ name: string; re: RegExp }> = [
    { name: "Badge import", re: /@\/components\/ui\/badge/ },
    { name: "<Badge tag", re: /<Badge\b/ },
    { name: "Sparkles icon", re: /\bSparkles\b/ },
    { name: "rounded-full", re: /\brounded-full\b/ },
    { name: "soft-ping", re: /\bsoft-ping\b/ },
    { name: "animate-bounce", re: /\banimate-bounce\b/ },
    { name: "float-left", re: /\bfloat-left\b/ },
    { name: "h-[380px]", re: /h-\[380px\]/ },
    { name: "sub-11px text", re: /text-\[(?:[0-9]|10)(?:\.[0-9]+)?px\]/ },
    { name: "window.alert/confirm", re: /\bwindow\.(?:alert|confirm)\b/ },
    { name: "raw emoji", re: /[🌱☕✈️📚💡]/u },
  ];

  for (const rel of uiFiles) {
    const src = readRel(rel);
    for (const rule of forbiddenPatterns) {
      assert.equal(rule.re.test(src), false, `DS_CLEAN_ZERO violation (${rule.name}) in ${rel}`);
    }
  }
});

test("Phase 5-1b: strict <= 200 raw line ceiling across ALL AI Tutor Studio client, server, and audit files", () => {
  const files = [
    ...listAiDirFiles(),
    "src/components/book/tutor-view.tsx",
    "src/components/book/shell/book-tab-router.tsx",
    "src/app/api/_lib/ai-pipeline.ts",
    "src/app/api/_lib/ai-pipeline-helpers.ts",
    "src/app/api/_lib/ai-schemas.ts",
    "src/app/api/_lib/ai-guard.ts",
    "src/app/api/tutor/route.ts",
    "src/app/api/ai-teacher/route.ts",
    "src/app/api/ai-story/route.ts",
    "src/app/api/persona-chat/route.ts",
    "src/app/api/error-analysis/route.ts",
    "src/lib/zai-shim.ts",
    "src/lib/zai-contents.ts",
    "src/lib/ai-pedagogical-fallback.ts",
    "src/lib/ai-assessment-fallback.ts",
    "src/lib/tutor-studio-v2-phase1.test.ts",
    "src/lib/tutor-studio-v2-phase2.test.ts",
    "src/lib/tutor-studio-v2-phase3.test.ts",
    "src/lib/tutor-studio-v2-phase4.test.ts",
    "src/lib/tutor-studio-v2-audit.test.ts",
  ];

  const offenders: string[] = [];
  for (const rel of files) {
    const lines = readRel(rel).split("\n").length;
    if (lines > 200) offenders.push(`${rel} (${lines})`);
  }
  assert.deepEqual(offenders, [], `Files exceeding 200 raw lines: ${offenders.join(", ")}`);
});

test("Phase 5-1c: preserved exports and deterministic contracts across Phases 1-4", () => {
  const req = buildGeminiRequest([
    { role: "system", content: "Coach" },
    { role: "user", content: "Hello" },
    { role: "assistant", content: "Hi! How are you?" },
    { role: "user", content: "I am fine." },
  ]);
  assert.equal(req.contents.length, 3);
  assert.equal(req.contents[1].role, "model");

  const parsedChat = parseCoachMessage("Nice work!\nعالی بود!\n💡 نکته: از am استفاده کن.");
  assert.equal(parsedChat.speechText, "Nice work!");
  assert.ok(parsedChat.coachTip?.includes("am"));

  const parsedLesson = parseTeacherReply(
    "نکتهٔ اصلی: کاربرد زمان حال.\nمثال‌ها:\n1. I study English. — من انگلیسی می‌خوانم.\n💡 نکتهٔ طلایی: فاعل سوم شخص s می‌گیرد.",
  );
  assert.ok(parsedLesson.mainPoint?.includes("زمان حال"));
  assert.equal(parsedLesson.examples.length, 1);
  assert.ok(parsedLesson.goldenTip?.includes("سوم شخص"));

  assert.equal(PERSONAS.length, 3);
  assert.equal(enLineOf("Welcome aboard!\nخوش آمدید"), "Welcome aboard!");
  assert.equal(STORY_MIN_WORDS, 3);
  assert.equal(STORY_MAX_WORDS, 12);
  assert.equal(TEACHER_MAX_WORDS, 15);
  assert.ok(DEFAULT_COLLOCATION_TOPICS.length > 0 && DEFAULT_STORY_GRAMMAR_TOPICS.length > 0);
  assert.equal(resolveDefaultLesson([{ lesson: 2 }, { lesson: 1 }]), 1);
  assert.ok(resolveGrammarTopics("collocations", []).length > 0);
  assert.ok(buildSpans("The forest is green.", ["forest"]).some((s) => s.hit && s.text === "forest"));
  assert.equal(extractEnglishForSpeech("Good job!\nآفرین!"), "Good job!");
  assert.equal(isValidMistakeQuestionId("q_01-abc"), true);
  assert.equal(
    isValidAnalysis({ pattern: "tense", summary: "ok", tip: "tip", drill: [{ text: "q", options: ["a"], answer: 0, explain: "e" }] }),
    true,
  );
  assert.equal(typeof pickRandomLessonWords, "function");
  assert.equal(typeof filterLessonWords, "function");
  assert.equal(typeof buildContextualStarters, "function");
});

test("Phase 5-1d: scopedBook isolation, AbortController cancellation, quota sync, and quiz navigation contracts", () => {
  const hookFiles = [
    { rel: "src/components/book/ai/use-free-chat.ts", scopeMarker: "resetForBookSwitch" },
    { rel: "src/components/book/ai/use-persona-chat.ts", scopeMarker: "scopedBook !== bookId" },
    { rel: "src/components/book/ai/use-teacher-panel.ts", scopeMarker: "scopedBook !== bookId" },
    { rel: "src/components/book/ai/use-story-maker.ts", scopeMarker: "scopedBook !== bookId" },
    { rel: "src/components/book/ai/use-error-analysis.ts", scopeMarker: "scopedBookId !== bookId" },
  ];

  for (const { rel, scopeMarker } of hookFiles) {
    const src = readRel(rel);
    assert.ok(src.includes(scopeMarker), `Missing book-switch guard (${scopeMarker}) in ${rel}`);
    assert.ok(src.includes("abortRef.current?.abort()"), `Missing AbortController cleanup in ${rel}`);
    assert.ok(src.includes("recordTabQuotaFromResponse"), `Missing live quota sync in ${rel}`);
  }

  const freeChatSrc = readRel("src/components/book/ai/free-chat.tsx");
  assert.ok(freeChatSrc.includes("scopedBook !== bookId"), "Preserve v27 compatibility marker in free-chat.tsx");

  const errorPanelSrc = readRel("src/components/book/ai/error-analysis-panel.tsx");
  assert.ok(errorPanelSrc.includes("ea.answered && ea.drillIdx < ea.drill.length"));
  assert.ok(errorPanelSrc.includes("مشاهده نتیجه تمرین"));

  const tutorViewSrc = readRel("src/components/book/tutor-view.tsx");
  assert.ok(tutorViewSrc.includes('onNavigate("quiz")'), "Expected ErrorAnalysisPanel -> quiz navigation link");

  const tabRouterSrc = readRel("src/components/book/shell/book-tab-router.tsx");
  assert.ok(tabRouterSrc.includes("<TutorView onNavigate={navigate}"), "Expected BookTabRouter -> TutorView onNavigate prop");

  const pipelineSrc = readRel("src/app/api/_lib/ai-pipeline.ts");
  assert.ok(pipelineSrc.includes("quotaHeaders"), "Expected quota headers attached in ai-pipeline.ts");
  assert.ok(pipelineSrc.includes("if (!usedFallback)"), "Expected fallback replies never cached in ai-pipeline.ts");
});
