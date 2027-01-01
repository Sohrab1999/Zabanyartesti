import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { NextRequest } from "next/server";
import { POST as dictLookupPost } from "@/app/api/dictionary-lookup/route";
import { POST as errorAnalysisPost } from "@/app/api/error-analysis/route";
import { POST as personaChatPost } from "@/app/api/persona-chat/route";
import { GET as questionsGet } from "@/app/api/questions/route";
import { GET as searchGet, resetSearchIndexCache } from "@/app/api/search/route";
import { POST as wordImagePost } from "@/app/api/word-image/route";
import {
  AI_FALLBACK_HEADER,
  AI_FALLBACK_LABEL,
  isAiFallbackResponse,
  resolveAiEngineBadgeLabel,
} from "@/components/book/ai/ai-pipeline";
import { isValidMistakeQuestionId } from "@/components/book/ai/use-error-analysis";
import { BOOKS, loadBookData } from "@/data/books/registry";
import {
  lookupLocalUniversalEntry,
  suggestDictionaryWords,
} from "@/lib/dictionary/local-aggregator";
import type { UniversalDictEntry } from "@/lib/dictionary/types";

const emptyCtx = { params: Promise.resolve({}) };

function makeJsonReq(url: string, body: unknown, ip = "198.51.100.150"): NextRequest {
  return new NextRequest(url, {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify(body),
  });
}

function walkCodeFiles(dir: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "data" || entry.name === "ui") continue;
      walkCodeFiles(full, out);
    } else if (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx")) {
      out.push(full);
    }
  }
  return out;
}

describe("Launch Readiness V5 Final Audit — End-to-End Verification of Phases 13 to 16", () => {
  it("1. verifies lookupLocalUniversalEntry, suggestDictionaryWords, POST /api/dictionary-lookup, and POST /api/word-image without AI key", async () => {
    const localWent = await lookupLocalUniversalEntry("went");
    assert.ok(localWent);
    assert.equal(localWent.headword, "go");
    assert.ok(localWent.irregularForms);

    const suggestions = await suggestDictionaryWords("endang", 6);
    assert.ok(suggestions.some((s) => s.headword === "endangered"));

    const prevGemini = process.env.GEMINI_API_KEY;
    const prevZai = process.env.ZAI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    delete process.env.ZAI_API_KEY;
    try {
      const dictRes = await dictLookupPost(
        makeJsonReq("http://localhost:3000/api/dictionary-lookup", { query: "resilience" }, "10.16.0.1"),
        emptyCtx,
      );
      assert.equal(dictRes.status, 200);
      assert.equal(dictRes.headers.get(AI_FALLBACK_HEADER), "pedagogical-local");
      const dictJson = (await dictRes.json()) as { entry?: UniversalDictEntry; fallback?: boolean };
      assert.equal(isAiFallbackResponse(dictRes, dictJson), true);
      assert.equal(dictJson.entry?.headword, "resilience");

      const uniqueWord = `persevere-${Date.now().toString(36).replace(/[0-9]/g, "b")}`;
      const imgRes = await wordImagePost(
        makeJsonReq(
          "http://localhost:3000/api/word-image",
          { word: uniqueWord, meaning: "پشتکار داشتن" },
          "10.16.0.2",
        ),
        emptyCtx,
      );
      assert.equal(imgRes.status, 200);
      assert.equal(imgRes.headers.get(AI_FALLBACK_HEADER), "pedagogical-local");
      const imgJson = (await imgRes.json()) as { image?: string; fallback?: boolean };
      assert.equal(isAiFallbackResponse(imgRes, imgJson), true);
      assert.ok((imgJson.image ?? "").length > 100);
    } finally {
      if (prevGemini !== undefined) process.env.GEMINI_API_KEY = prevGemini;
      if (prevZai !== undefined) process.env.ZAI_API_KEY = prevZai;
    }
  });

  it("2. verifies seed-* IDs in error analysis, /api/questions resolution, and X-AI-Fallback in error-analysis & persona-chat", async () => {
    assert.equal(isValidMistakeQuestionId("seed-vision-one-1"), true);
    assert.equal(isValidMistakeQuestionId("seed-collocations-12"), true);

    const qReq = new NextRequest(
      "http://localhost:3000/api/questions?ids=seed-vision-one-1&book=vision-one",
      { headers: { "x-forwarded-for": "10.16.0.3" } },
    );
    const qRes = await questionsGet(qReq);
    assert.equal(qRes.status, 200);
    const qBody = (await qRes.json()) as {
      questions: { id: string; text: string; options: string[]; answer: number }[];
    };
    assert.equal(qBody.questions.length, 1);

    const prevGemini = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    try {
      const eaRes = await errorAnalysisPost(
        makeJsonReq(
          "http://localhost:3000/api/error-analysis",
          { questions: qBody.questions, book: { id: "vision-one", title: "ویژن ۱" } },
          "10.16.0.4",
        ),
        emptyCtx,
      );
      assert.equal(eaRes.status, 200);
      assert.equal(eaRes.headers.get(AI_FALLBACK_HEADER), "pedagogical-local");
      const eaJson = (await eaRes.json()) as { analysis?: { pattern: string }; fallback?: boolean };
      assert.equal(isAiFallbackResponse(eaRes, eaJson), true);
      assert.ok((eaJson.analysis?.pattern ?? "").length > 0);

      const personaRes = await personaChatPost(
        makeJsonReq(
          "http://localhost:3000/api/persona-chat",
          {
            persona: "stranger",
            level: "A2",
            messages: [{ role: "user", content: "Hi Sam! How are you today?" }],
            book: { id: "vision-one", title: "ویژن ۱" },
          },
          "10.16.0.5",
        ),
        emptyCtx,
      );
      assert.equal(personaRes.status, 200);
      assert.equal(personaRes.headers.get(AI_FALLBACK_HEADER), "pedagogical-local");
      const personaJson = (await personaRes.json()) as { reply?: string; fallback?: boolean };
      assert.equal(isAiFallbackResponse(personaRes, personaJson), true);
      assert.equal(resolveAiEngineBadgeLabel(true), AI_FALLBACK_LABEL);
    } finally {
      if (prevGemini !== undefined) process.env.GEMINI_API_KEY = prevGemini;
    }
  });

  it("3. verifies non-empty data.dictionary & data.conversations across all 11 books in loadBookData and /api/search, plus <= 200 line ceiling across src/", async () => {
    resetSearchIndexCache();
    assert.equal(BOOKS.length, 11);

    for (const meta of BOOKS) {
      const data = await loadBookData(meta.id);
      assert.ok(data, `Book ${meta.id} must load`);
      assert.ok(data.dictionary.length > 0, `${meta.id} must have non-empty data.dictionary`);
      assert.ok(data.conversations.length > 0, `${meta.id} must have non-empty data.conversations`);
      assert.equal(data.stats.dictionary, data.dictionary.length);
      assert.equal(data.stats.conversations, data.conversations.length);
    }

    const searchReq = new NextRequest("http://localhost:3000/api/search?q=make", {
      headers: { "x-forwarded-for": "10.16.0.6" },
    });
    const searchRes = await searchGet(searchReq);
    assert.equal(searchRes.status, 200);
    const searchJson = (await searchRes.json()) as { books: { id: string }[]; total: number };
    assert.ok(searchJson.total > 0);
    assert.ok(searchJson.books.some((b) => b.id === "collocations"));

    const codeFiles = walkCodeFiles(path.join(process.cwd(), "src"));
    for (const full of codeFiles) {
      const lines = fs.readFileSync(full, "utf8").trimEnd().split("\n").length;
      const rel = path.relative(process.cwd(), full);
      assert.ok(lines <= 200, `${rel} has ${lines} lines (> 200 ceiling)`);
    }
  });
});
