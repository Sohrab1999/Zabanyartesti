import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { parseExampleStudyPrefs } from "@/lib/dictionary/example-study-prefs";
import {
  buildExampleCacheHeadword,
  clearExampleMemoryCacheForTests,
  readCachedExampleTranslation,
  saveCachedExampleTranslation,
  validateTranslateExampleInput,
} from "@/lib/dictionary/example-translation-cache";
import { findParallelFocusSpans, tokenizeExampleWords } from "@/lib/dictionary/parallel-focus";

test("Parallel Focus Highlighting highlights matching Persian noun, compound verb, and irregular verb stems", () => {
  const s1 = "ما تا فردا به یک پاسخ قطعی نیاز داریم.";
  const spans1 = findParallelFocusSpans(s1, ["پاسخ، جواب"]);
  assert.ok(spans1.length >= 1);
  assert.equal(s1.slice(spans1[0]!.start, spans1[0]!.end), "پاسخ");

  const s2 = "همه باید از محیط‌زیست محافظت کنند.";
  const spans2 = findParallelFocusSpans(s2, ["محافظت کردن"]);
  assert.ok(spans2.length >= 1);
  assert.equal(s2.slice(spans2[0]!.start, spans2[0]!.end), "محافظت");

  const s3 = "او هر روز به مدرسه می‌رود.";
  const spans3 = findParallelFocusSpans(s3, ["رفتن"]);
  assert.ok(spans3.length >= 1);
  assert.ok(s3.slice(spans3[0]!.start, spans3[0]!.end).includes("می‌رود"));
});

test("tokenizeExampleWords isolates target headword and marks other English words clickable", () => {
  const tokens = tokenizeExampleWords("We need a definite answer tomorrow!", "answer");
  const target = tokens.find((t) => t.isTarget);
  assert.equal(target?.text, "answer");

  const clickable = tokens.filter((t) => Boolean(t.lookupWord)).map((t) => t.lookupWord);
  assert.deepEqual(clickable, ["we", "need", "definite", "tomorrow"]);
});

test("parseExampleStudyPrefs provides safe defaults and parses persisted overrides", () => {
  assert.deepEqual(parseExampleStudyPrefs("{}"), { recallBlur: false, parallelFocus: true });
  assert.deepEqual(
    parseExampleStudyPrefs(JSON.stringify({ recallBlur: true, parallelFocus: false })),
    { recallBlur: true, parallelFocus: false },
  );
  assert.deepEqual(parseExampleStudyPrefs("bad-json"), { recallBlur: false, parallelFocus: true });
});

test("Self-healing example translation input validator and cache keys enforce safety", async () => {
  assert.equal(validateTranslateExampleInput(null).ok, false);
  assert.equal(validateTranslateExampleInput({ sentence: "   " }).ok, false);
  assert.equal(validateTranslateExampleInput({ sentence: "۱۲۳۴۵" }).ok, false);
  assert.equal(validateTranslateExampleInput({ sentence: "a".repeat(261) }).ok, false);

  const ok = validateTranslateExampleInput({
    sentence: "We\u0000 need   a definite answer.",
    headword: "answer",
  });
  assert.equal(ok.ok, true);
  if (ok.ok) {
    assert.equal(ok.sentence, "We need a definite answer.");
    assert.equal(ok.headword, "answer");
  }

  const k1 = buildExampleCacheHeadword("We need a definite answer!");
  const k2 = buildExampleCacheHeadword("  we need a definite answer  ");
  assert.ok(k1 && k1.startsWith("ex::"));
  assert.equal(k1, k2);

  clearExampleMemoryCacheForTests();
  assert.equal(await saveCachedExampleTranslation("Sample sentence here.", "English only no Persian"), false);
  await saveCachedExampleTranslation("Sample sentence here.", "این یک جمله نمونه است.");
  assert.equal(await readCachedExampleTranslation("sample sentence here!"), "این یک جمله نمونه است.");
  clearExampleMemoryCacheForTests();
});

test("Phase 4 files meet <= 200 line ceiling, zero-pill, >= 11px, and server-side Gemini hygiene", () => {
  const phase4Files = [
    "src/lib/dictionary/parallel-focus.ts",
    "src/lib/dictionary/example-study-prefs.ts",
    "src/lib/dictionary/example-translation-cache.ts",
    "src/components/book/dictionary/example-mini-lookup-card.tsx",
    "src/components/book/dictionary/interactive-example-row.tsx",
    "src/components/book/dictionary/dict-sense-list.tsx",
    "src/components/book/dictionary/universal-entry-card.tsx",
    "src/app/api/dictionary-translate-example/route.ts",
  ];

  for (const rel of phase4Files) {
    const src = fs.readFileSync(path.join(process.cwd(), rel), "utf8");
    const lines = src.split("\n").length;
    assert.ok(lines <= 200, `${rel} has ${lines} lines (> 200)`);
    assert.ok(!src.includes("rounded-full"), `${rel} contains disallowed rounded-full`);
    assert.ok(!/text-\[(?:8|9|10)px\]/.test(src), `${rel} contains sub-11px font size`);
    assert.ok(!src.includes("dangerouslySetInnerHTML"), `${rel} must not use dangerouslySetInnerHTML`);
    if (rel.startsWith("src/components/")) {
      assert.ok(!src.includes("@google/genai"), `${rel} must never import @google/genai on client`);
    }
  }

  const routeSrc = fs.readFileSync(
    path.join(process.cwd(), "src/app/api/dictionary-translate-example/route.ts"),
    "utf8",
  );
  assert.ok(routeSrc.includes("ai.interactions.create"), "server route must use ai.interactions.create");
  assert.ok(routeSrc.includes('"gemini-helium"'), "server route must use approved gemini-helium model");
  assert.ok(routeSrc.includes("store: false"), "server route must set store: false");
  assert.ok(routeSrc.includes("aistudio-build"), "server route must set User-Agent header");
});
