import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { NextRequest } from "next/server";
import { buildTutorSystemPrompt } from "@/app/api/_lib/book";
import { POST as postTutor } from "@/app/api/tutor/route";
import { POST as postTeacher } from "@/app/api/ai-teacher/route";
import { POST as postStory } from "@/app/api/ai-story/route";
import { POST as postPersona } from "@/app/api/persona-chat/route";
import { POST as postSentenceCheck } from "@/app/api/sentence-check/route";
import {
  DEFAULT_COLLOCATION_TOPICS,
  DEFAULT_STORY_GRAMMAR_TOPICS,
  resolveGrammarTopics,
} from "@/components/book/ai/use-teacher-panel";
import { buildSpans } from "@/components/book/ai/use-story-maker";
import { BOOKS, loadBookData } from "@/data/books/registry";
import { evaluateSentenceLocally } from "@/lib/sentence-checker";

function makePostRequest(url: string, body: unknown, ip = "10.33.44.55"): NextRequest {
  return new NextRequest(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": ip,
    },
    body: JSON.stringify(body),
  });
}

test("Phase 3.1: buildTutorSystemPrompt generates dynamic book-specific system prompts for all 11 books", () => {
  for (const meta of BOOKS) {
    const prompt = buildTutorSystemPrompt({
      id: meta.id,
      title: meta.title,
      grade: meta.gradeLabel,
    });
    assert.ok(prompt.length > 100);
    if (meta.id !== "vision-one") {
      assert.equal(
        prompt.includes("کتاب Vision 1 پایه دهم"),
        false,
        `Book ${meta.id} should not contain hardcoded Vision 1 Grade 10 prompt`,
      );
    }
  }
  const collocationsPrompt = buildTutorSystemPrompt({ id: "collocations" });
  assert.ok(collocationsPrompt.includes("۱۰۰۰ کالوکیشن کاربردی"));

  const hillPrompt = buildTutorSystemPrompt({ id: "hill-intro" });
  assert.ok(hillPrompt.includes("Introductory Steps"));
});

test("Phase 3.1: resolveGrammarTopics provides non-empty topics for all 11 books including collocations and hill-*", async () => {
  assert.deepEqual(resolveGrammarTopics("collocations", []), [...DEFAULT_COLLOCATION_TOPICS]);
  assert.deepEqual(resolveGrammarTopics("hill-intro", []), [...DEFAULT_STORY_GRAMMAR_TOPICS]);
  for (const meta of BOOKS) {
    const bookData = await loadBookData(meta.id);
    assert.ok(bookData, `BookData for ${meta.id} must load`);
    const topics = resolveGrammarTopics(meta.id, bookData.grammar.lessons);
    assert.ok(
      topics.length >= 3,
      `Book ${meta.id} must have at least 3 grammar/usage topics, got ${topics.length}`,
    );
    assert.equal(topics.length, bookData.grammar.lessons.length);
  }
});

test("Phase 3.2: AI routes (/api/tutor, /api/ai-teacher, /api/ai-story, /api/persona-chat, /api/sentence-check) return 200 via local pedagogical fallback without GEMINI_API_KEY", async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  const routeCtx = { params: Promise.resolve({}) };
  try {
    // 1. /api/tutor
    const tutorRes = await postTutor(
      makePostRequest("http://localhost:3000/api/tutor", {
        messages: [{ role: "user", content: "He go to school every day." }],
        book: { id: "grade-9", title: "زبان انگلیسی نهم" },
      }, "10.33.1.1"),
      routeCtx,
    );
    assert.equal(tutorRes.status, 200);
    const tutorJson = (await tutorRes.json()) as { reply?: string };
    assert.ok(tutorJson.reply && tutorJson.reply.includes("(ترجمه:"));

    // 2. /api/ai-teacher
    const teacherRes = await postTeacher(
      makePostRequest("http://localhost:3000/api/ai-teacher", {
        topic: "کالوکیشن‌های Make و Do در مکالمه",
        words: ["make a mistake", "do homework", "take a break"],
        level: "A2",
        book: { id: "collocations", title: "۱۰۰۰ کالوکیشن کاربردی" },
      }, "10.33.1.2"),
      routeCtx,
    );
    assert.equal(teacherRes.status, 200);
    const teacherJson = (await teacherRes.json()) as { reply?: string };
    assert.ok(teacherJson.reply?.includes("نکتهٔ اصلی:"));
    assert.ok(teacherJson.reply?.includes("مثال‌ها:"));
    assert.ok(teacherJson.reply?.includes("نکتهٔ طلایی:"));

    // 3. /api/ai-story
    const storyWords = ["nature", "animal", "protect", "forest", "future", "planet"];
    const storyRes = await postStory(
      makePostRequest("http://localhost:3000/api/ai-story", {
        words: storyWords,
        lesson: 1,
        book: { id: "vision-one", title: "ویژن وان" },
      }, "10.33.1.3"),
      routeCtx,
    );
    assert.equal(storyRes.status, 200);
    const storyJson = (await storyRes.json()) as {
      story?: string;
      question?: string;
      options?: string[];
      answer?: number;
    };
    assert.ok(storyJson.story && storyJson.story.length >= 40);
    assert.equal(storyJson.options?.length, 3);
    assert.equal(typeof storyJson.answer, "number");
    const spans = buildSpans(storyJson.story, storyWords);
    const hitWords = new Set(spans.filter((s) => s.hit).map((s) => s.text.toLowerCase()));
    for (const w of storyWords) {
      assert.ok(hitWords.has(w), `Fallback story must include "${w}" verbatim`);
    }

    // 4. /api/persona-chat
    const personaRes = await postPersona(
      makePostRequest("http://localhost:3000/api/persona-chat", {
        persona: "traveler",
        level: "B1",
        messages: [{ role: "user", content: "i can goes with you to the bazaar" }],
        book: { id: "hill-intro", title: "Introductory Steps" },
      }, "10.33.1.4"),
      routeCtx,
    );
    assert.equal(personaRes.status, 200);
    const personaJson = (await personaRes.json()) as { reply?: string };
    assert.ok(personaJson.reply && personaJson.reply.includes("💡"));

    // 5. /api/sentence-check
    const sentenceRes = await postSentenceCheck(
      makePostRequest("http://localhost:3000/api/sentence-check", {
        sentence: "he go to the forest yesterday",
        word: "forest",
        book: { id: "vision-one", title: "ویژن وان" },
      }, "10.33.1.5"),
      routeCtx,
    );
    assert.equal(sentenceRes.status, 200);
    const sentenceJson = (await sentenceRes.json()) as {
      valid?: boolean;
      score?: number;
      correctedSentence?: string;
      feedbackFa?: string;
      grammarTipFa?: string;
    };
    assert.equal(sentenceJson.valid, false);
    assert.ok(sentenceJson.correctedSentence?.includes("He goes"));
    assert.ok((sentenceJson.feedbackFa?.length ?? 0) > 10);

    const validEval = await evaluateSentenceLocally({
      sentence: "We must protect endangered animals in the forest.",
      word: "protect",
      book: { id: "vision-one" },
    });
    assert.equal(validEval.valid, true);
    assert.equal(validEval.score, 100);
  } finally {
    if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
  }
});

test("Phase 3: enforces the <= 200 line ceiling on all Phase 3 modified and created files", () => {
  const files = [
    "src/app/api/_lib/book.ts",
    "src/app/api/_lib/ai-pipeline.ts",
    "src/app/api/tutor/route.ts",
    "src/app/api/ai-teacher/route.ts",
    "src/app/api/ai-story/route.ts",
    "src/app/api/persona-chat/route.ts",
    "src/app/api/explain/route.ts",
    "src/app/api/sentence-check/route.ts",
    "src/components/book/ai/use-teacher-panel.ts",
    "src/lib/ai-pedagogical-fallback.ts",
    "src/lib/sentence-checker.ts",
  ];
  for (const rel of files) {
    const fullPath = path.join(process.cwd(), rel);
    const lineCount = fs.readFileSync(fullPath, "utf8").trimEnd().split("\n").length;
    assert.ok(lineCount <= 200, `${rel} has ${lineCount} lines (> 200)`);
  }
});
