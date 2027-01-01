import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { NextRequest } from "next/server";
import { POST as dictLookupPost } from "@/app/api/dictionary-lookup/route";
import { GET as questionsGet } from "@/app/api/questions/route";
import { POST as wordImagePost } from "@/app/api/word-image/route";
import { isValidMistakeQuestionId } from "@/components/book/ai/use-error-analysis";
import { buildDictionaryLookupFallback, buildWordImageFallbackBase64 } from "./dictionary/ai-lookup-fallback";
import type { UniversalDictEntry } from "./dictionary/types";

const emptyCtx = { params: Promise.resolve({}) };

function makeJsonReq(url: string, body: unknown, ip = "198.51.100.130"): NextRequest {
  return new NextRequest(url, {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify(body),
  });
}

describe("Phase 13 Audit — Error Analysis Seed IDs & Local Fallbacks for Dictionary Lookup and Word Image", () => {
  it("1. accepts hyphenated static seed question IDs in isValidMistakeQuestionId and resolves them in /api/questions", async () => {
    const seedIds = [
      "seed-vision-one-1",
      "seed-grade-7-12",
      "seed-collocations-5",
      "seed-hill-intro-3",
      "cm9abc1234567890",
    ];
    for (const id of seedIds) {
      assert.equal(isValidMistakeQuestionId(id), true, `ID ${id} must be accepted`);
    }
    assert.equal(isValidMistakeQuestionId("bad id!"), false);
    assert.equal(isValidMistakeQuestionId("a"), false);

    const req = new NextRequest(
      "http://localhost:3000/api/questions?book=collocations&ids=seed-collocations-1,seed-collocations-2",
      { headers: { "x-forwarded-for": "198.51.100.130" } },
    );
    const res = await questionsGet(req);
    assert.equal(res.status, 200);
    const json = (await res.json()) as { questions?: Array<{ id: string; text: string }> };
    assert.ok(Array.isArray(json.questions) && json.questions.length === 2);
    assert.equal(json.questions[0]?.id, "seed-collocations-1");
  });

  it("2. provides local fallback in POST /api/dictionary-lookup for both in-book and out-of-book queries without API key", async () => {
    const prevKey = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    try {
      const resInBook = await dictLookupPost(
        makeJsonReq("http://localhost:3000/api/dictionary-lookup", { query: "protect" }, "198.51.100.131"),
        emptyCtx,
      );
      assert.equal(resInBook.status, 200);
      assert.equal(resInBook.headers.get("X-AI-Fallback"), "pedagogical-local");
      const jsonInBook = (await resInBook.json()) as { entry?: UniversalDictEntry; fallback?: boolean };
      assert.equal(jsonInBook.fallback, true);
      assert.equal(jsonInBook.entry?.headword, "protect");
      assert.ok((jsonInBook.entry?.senses.length ?? 0) > 0);
      const firstEx = jsonInBook.entry?.senses[0]?.examples[0];
      assert.ok((firstEx?.en ?? "").length > 0);
      assert.ok(!(firstEx?.fa ?? "").includes("کاربرد «"));

      const resOutBook = await dictLookupPost(
        makeJsonReq("http://localhost:3000/api/dictionary-lookup", { query: "serendipity" }, "198.51.100.132"),
        emptyCtx,
      );
      assert.equal(resOutBook.status, 200);
      const jsonOutBook = (await resOutBook.json()) as { entry?: UniversalDictEntry; fallback?: boolean };
      assert.equal(jsonOutBook.entry?.headword, "serendipity");
      assert.ok((jsonOutBook.entry?.senses.length ?? 0) > 0);
      assert.ok((jsonOutBook.entry?.phoneticUk ?? "").startsWith("/"));
    } finally {
      if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
    }
  });

  it("3. provides educational SVG Base64 fallback in POST /api/word-image without API key", async () => {
    const prevKey = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    try {
      const uniqueWord = `resilient-${Date.now().toString(36).replace(/[0-9]/g, "a")}`;
      const res = await wordImagePost(
        makeJsonReq(
          "http://localhost:3000/api/word-image",
          { word: uniqueWord, meaning: "مقاوم و انعطاف‌پذیر" },
          "198.51.100.133",
        ),
        emptyCtx,
      );
      assert.equal(res.status, 200);
      const json = (await res.json()) as { image?: string; fallback?: boolean };
      assert.ok(typeof json.image === "string" && json.image.startsWith("PHN2Zy"));
      const decodedSvg = Buffer.from(json.image, "base64").toString("utf8");
      assert.ok(decodedSvg.includes("<svg"));
      assert.ok(decodedSvg.includes("مقاوم و انعطاف‌پذیر"));
    } finally {
      if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
    }
  });

  it("4. verifies direct helper outputs and strict <= 200 line ceiling on all Phase 13 files", async () => {
    const directFallback = await buildDictionaryLookupFallback("endangered");
    assert.ok(directFallback && directFallback.synonyms.length > 0);
    const svgB64 = buildWordImageFallbackBase64("nature", "طبیعت");
    assert.ok(svgB64.startsWith("PHN2Zy"));

    const files = [
      "src/components/book/ai/use-error-analysis.ts",
      "src/lib/dictionary/ai-lookup-fallback.ts",
      "src/app/api/dictionary-lookup/route.ts",
      "src/app/api/word-image/route.ts",
      "src/components/book/lookup/lookup-meaning-tab.tsx",
      "src/lib/phase13-error-analysis-ai-fallbacks.test.ts",
    ];
    for (const rel of files) {
      const full = path.join(process.cwd(), rel);
      const count = fs.readFileSync(full, "utf8").trimEnd().split("\n").length;
      assert.ok(count <= 200, `${rel} has ${count} lines (> 200 ceiling)`);
    }
  });
});
