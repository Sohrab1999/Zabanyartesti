import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { NextRequest } from "next/server";
import { GET as dictLookupGet, POST as dictLookupPost } from "@/app/api/dictionary-lookup/route";
import {
  lookupLocalUniversalEntry,
  resetLocalUniversalIndexCache,
  suggestDictionaryWords,
} from "@/lib/dictionary/local-aggregator";
import type { DictSuggestionItem, UniversalDictEntry } from "@/lib/dictionary/types";

test("Launch Readiness v25 (Phase 93): local-aggregator aggregates 11 books, resolves English/Persian/irregular verbs, and provides exact/prefix/persian/fuzzy suggestions", async () => {
  resetLocalUniversalIndexCache();

  const protect = await lookupLocalUniversalEntry("protect");
  assert.ok(protect);
  assert.equal(protect.headword, "protect");
  assert.ok(protect.senses.length >= 1);
  assert.ok(protect.bookOccurrences.length >= 1);
  assert.ok(protect.synonyms.includes("save"));
  assert.ok(protect.imageUrl?.endsWith("/img/protect.webp"));

  const faHit = await lookupLocalUniversalEntry("محافظت");
  assert.ok(faHit);
  assert.ok(faHit.senses.some((s) => s.meaningFa.includes("محافظت")));

  const wentHit = await lookupLocalUniversalEntry("went");
  assert.ok(wentHit);
  assert.equal(wentHit.headword, "go");
  assert.equal(wentHit.irregularForms?.base, "go");

  const prefixSug = await suggestDictionaryWords("endang", 6);
  assert.ok(prefixSug.some((s) => s.headword === "endangered" && s.matchKind === "prefix"));

  const faSug = await suggestDictionaryWords("محافظت", 6);
  assert.ok(faSug.length > 0);
  assert.equal(faSug[0]?.matchKind, "persian");

  const fuzzySug = await suggestDictionaryWords("protcet", 6);
  assert.ok(fuzzySug.some((s) => s.headword === "protect" && s.matchKind === "fuzzy"));

  const getEntryReq = new NextRequest("http://localhost:3000/api/dictionary-lookup?q=protect&mode=entry", {
    headers: { "x-forwarded-for": "10.25.0.1" },
  });
  const getEntryRes = await dictLookupGet(getEntryReq);
  assert.equal(getEntryRes.status, 200);
  const getEntryJson = (await getEntryRes.json()) as { entry?: UniversalDictEntry | null };
  assert.equal(getEntryJson.entry?.headword, "protect");
  assert.ok((getEntryJson.entry?.bookOccurrences.length ?? 0) >= 1);

  const getSugReq = new NextRequest("http://localhost:3000/api/dictionary-lookup?q=protcet&mode=suggest", {
    headers: { "x-forwarded-for": "10.25.0.2" },
  });
  const getSugRes = await dictLookupGet(getSugReq);
  assert.equal(getSugRes.status, 200);
  const getSugJson = (await getSugRes.json()) as { suggestions?: DictSuggestionItem[] };
  assert.ok(getSugJson.suggestions?.some((s) => s.headword === "protect"));
});

test("Launch Readiness v25 (Phase 94, 95 & 96): WordBookBadges scopes sentences to headword, SmartDictSearchBar syncs activeQuery, GlobalSearch activates book on bookshelf, POST /api/dictionary-lookup preserves bookOccurrences/irregularForms, and all src/ files obey <= 200 raw lines", async () => {
  const prevGemini = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  try {
    const postRes = await dictLookupPost(
      new NextRequest("http://localhost:3000/api/dictionary-lookup", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "10.25.0.3" },
        body: JSON.stringify({ query: "went" }),
      }),
      { params: Promise.resolve({}) },
    );
    assert.equal(postRes.status, 200);
    const postJson = (await postRes.json()) as { entry?: UniversalDictEntry; fallback?: boolean };
    assert.equal(postJson.entry?.headword, "go");
    assert.equal(postJson.entry?.irregularForms?.base, "go");
  } finally {
    if (prevGemini !== undefined) process.env.GEMINI_API_KEY = prevGemini;
  }

  const routeSrc = fs.readFileSync(
    path.join(process.cwd(), "src/app/api/dictionary-lookup/route.ts"),
    "utf8",
  );
  assert.ok(routeSrc.includes("async parseOutput(raw, { query })"));
  assert.ok(routeSrc.includes("const local = (await lookupLocalUniversalEntry(parsedEntry.headword)) ?? (await lookupLocalUniversalEntry(query));"));
  assert.ok(routeSrc.includes("bookOccurrences: local.bookOccurrences"));
  assert.ok(routeSrc.includes("irregularForms: parsedEntry.irregularForms ?? local.irregularForms"));

  const badgesSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/book/dictionary/word-book-badges.tsx"),
    "utf8",
  );
  assert.ok(badgesSrc.includes("const isSameWord = ctxState.headword === headword;"));
  assert.ok(badgesSrc.includes("const sentences = isSameWord ? ctxState.sentences : null;"));
  assert.ok(badgesSrc.includes("const openCtx = isSameWord ? ctxState.open : false;"));

  const searchBarSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/book/dictionary/smart-dict-search-bar.tsx"),
    "utf8",
  );
  assert.ok(searchBarSrc.includes("const isSameQuery = draftState.baseQuery === activeQuery;"));
  assert.ok(searchBarSrc.includes("const inputVal = isSameQuery ? draftState.value : activeQuery;"));
  assert.ok(searchBarSrc.includes("const openDropdown = isSameQuery ? draftState.openDropdown : false;"));

  const globalSearchSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/book/global-search.tsx"),
    "utf8",
  );
  assert.ok(globalSearchSrc.includes('const targetBook = (dictEntry?.bookOccurrences?.[0]?.bookId as BookId | undefined) ?? results[0]?.id ?? "vision-one";'));
  assert.ok(globalSearchSrc.includes("if (!bookId) setBook(id);"));

  const srcRoot = path.join(process.cwd(), "src");
  const overLimit: string[] = [];
  function walk(dir: string) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      const rel = path.relative(srcRoot, full).replace(/\\/g, "/");
      if (entry.isDirectory()) {
        if (rel === "data" || rel.startsWith("data/") || rel === "components/ui" || rel.startsWith("components/ui/")) continue;
        walk(full);
      } else if (entry.isFile() && /\.(ts|tsx)$/.test(entry.name)) {
        const lines = fs.readFileSync(full, "utf8").split("\n").length;
        if (lines > 200) overLimit.push(`${rel}: ${lines}`);
      }
    }
  }
  walk(srcRoot);
  assert.deepEqual(overLimit, [], `Files exceeding 200 raw lines: ${overLimit.join(", ")}`);

  const roadmap = fs.readFileSync(
    path.join(process.cwd(), "نقشه راه ها/نقشه-راه-جامع-ممیزی-محصول-معماری-و-آمادگی-لانچ.md"),
    "utf8",
  );
  const completedSection = roadmap.split("### فازهای جدید پیشِ رو")[0] ?? roadmap;
  assert.equal(/^\s*-\s*\[ \]/m.test(completedSection), false, "Expected all roadmap checkboxes through Phase 96 to be checked [x]");
});

