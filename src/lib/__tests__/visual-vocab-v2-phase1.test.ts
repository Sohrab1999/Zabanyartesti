import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  buildAtlasCandidates, extractKeywordCandidates, isBlockedIdiom, lemmatizeCandidates,
} from "../word-atlas/matcher";
import {
  ensureWordAtlasIndex, resetWordAtlasCacheForTest, resolveWordAtlasMedia,
} from "../word-atlas/resolver";
import {
  DEFAULT_VISUAL_PREFS, LEGACY_FLASHCARD_MODE_CANONICAL_KEY, LEGACY_FLASHCARD_MODE_V1_KEY,
  LEGACY_VOCAB_SHOW_IMAGES_KEY, resolveVisualPrefs, VISUAL_PREFS_KEY, type StorageLike,
} from "../visual-prefs-store";
import { collectBackup, restoreBackup } from "../progress-backup";

const ROOT = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");

function createMemoryStorage(initial: Record<string, string> = {}): StorageLike & { data: Map<string, string> } {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (k) => (data.has(k) ? data.get(k)! : null),
    setItem: (k, v) => { data.set(k, v); },
    removeItem: (k) => { data.delete(k); },
  };
}

test("فاز ۱.۱ و ۱.۲: نرمال‌سازی املای US/UK، اشتقاق baker/florist/shopkeeper و کلیدواژه عبارات چندکلمه‌ای", async () => {
  assert.ok(lemmatizeCandidates("color").includes("colour"));
  assert.ok(lemmatizeCandidates("yoghourt").includes("yogurt"));
  assert.ok(lemmatizeCandidates("math").includes("maths"));
  assert.ok(lemmatizeCandidates("baker").includes("bake"));
  assert.ok(lemmatizeCandidates("florist").includes("flower"));
  assert.ok(lemmatizeCandidates("shopkeeper").includes("shop"));
  assert.ok(lemmatizeCandidates("backache").includes("back"));

  assert.equal(isBlockedIdiom("break a leg"), true);
  assert.deepEqual(extractKeywordCandidates("break a leg"), []);
  assert.equal(extractKeywordCandidates("help charity")[0]?.term, "charity");
  assert.equal(buildAtlasCandidates("help charity", false).some((c) => c.kind === "keyword"), false);

  resetWordAtlasCacheForTest();
  const origFetch = globalThis.fetch;
  globalThis.fetch = (async () =>
    new Response(
      JSON.stringify({
        words: [
          ["bake", "bake", "", "/beɪk/", 0, 14, 1],
          ["flower", "flower", "", "/ˈflaʊər/", 0, 13, 1],
          ["shop", "shop", "", "/ʃɒp/", 0, 12, 1],
          ["colour", "colour", "", "/ˈkʌlər/", 0, 14, 1],
          ["yogurt", "yogurt", "", "/ˈjɒɡət/", 0, 14, 1],
          ["charity", "charity", "", "/ˈtʃærəti/", 2, 6, 1],
          ["room", "room", "", "/ruːm/", 0, 14, 1],
        ],
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    )) as typeof fetch;

  try {
    await ensureWordAtlasIndex();
    assert.equal(resolveWordAtlasMedia("bake")?.phoneticUk, "/beɪk/");
    assert.equal(resolveWordAtlasMedia("baker")?.atlasSlug, "bake");
    assert.equal(resolveWordAtlasMedia("baker")?.matchKind, "lemma");
    assert.equal(resolveWordAtlasMedia("baker")?.phoneticUk, undefined);
    assert.equal(resolveWordAtlasMedia("color")?.atlasSlug, "colour");
    assert.equal(resolveWordAtlasMedia("yoghourt")?.atlasSlug, "yogurt");

    const charity = resolveWordAtlasMedia("help charity");
    assert.equal(charity?.atlasSlug, "charity");
    assert.equal(charity?.matchKind, "keyword");
    assert.equal(charity?.matchedToken, "charity");
    assert.equal(charity?.phoneticUk, undefined);
    assert.equal(resolveWordAtlasMedia("living room")?.atlasSlug, "room");
    assert.equal(resolveWordAtlasMedia("help charity", { allowKeywordFallback: false }), null);
    assert.equal(resolveWordAtlasMedia("break a leg"), null);
  } finally {
    resetWordAtlasCacheForTest();
    globalThis.fetch = origFetch;
  }
});

test("فاز ۱.۳ و ۱.۴: مهاجرت visual-prefs-store، همگام‌سازی backup و اتصال VocabIllustration", () => {
  assert.ok(VISUAL_PREFS_KEY.startsWith("visionone:"));
  assert.deepEqual(resolveVisualPrefs(createMemoryStorage()), DEFAULT_VISUAL_PREFS);

  const legacy = createMemoryStorage({
    [LEGACY_VOCAB_SHOW_IMAGES_KEY]: "false",
    [LEGACY_FLASHCARD_MODE_V1_KEY]: "both",
  });
  const migrated = resolveVisualPrefs(legacy);
  assert.deepEqual(migrated, { showImages: false, flashcardImageMode: "both" });
  assert.equal(legacy.data.has(LEGACY_VOCAB_SHOW_IMAGES_KEY), false);
  assert.equal(legacy.data.has(LEGACY_FLASHCARD_MODE_V1_KEY), false);
  assert.deepEqual(JSON.parse(legacy.data.get(VISUAL_PREFS_KEY)!), migrated);

  const canonicalFc = createMemoryStorage({ [LEGACY_FLASHCARD_MODE_CANONICAL_KEY]: "off" });
  assert.deepEqual(resolveVisualPrefs(canonicalFc), { showImages: true, flashcardImageMode: "off" });

  const mockEntries = new Map<string, string>([
    [VISUAL_PREFS_KEY, JSON.stringify({ showImages: false, flashcardImageMode: "both" })],
  ]);
  const prevStorage = (globalThis as { localStorage?: unknown }).localStorage;
  (globalThis as { localStorage?: unknown }).localStorage = {
    get length() { return mockEntries.size; },
    key: (i: number) => Array.from(mockEntries.keys())[i] ?? null,
    getItem: (k: string) => mockEntries.get(k) ?? null,
    setItem: (k: string, v: string) => { mockEntries.set(k, v); },
    removeItem: (k: string) => { mockEntries.delete(k); },
  };
  try {
    const backup = collectBackup();
    assert.equal(backup.data[VISUAL_PREFS_KEY], JSON.stringify({ showImages: false, flashcardImageMode: "both" }));
    mockEntries.clear();
    assert.equal(restoreBackup(backup.data), 1);
    assert.equal(mockEntries.get(VISUAL_PREFS_KEY), JSON.stringify({ showImages: false, flashcardImageMode: "both" }));
  } finally {
    (globalThis as { localStorage?: unknown }).localStorage = prevStorage;
  }

  const illusSrc = read("src/components/book/atlas/vocab-illustration.tsx");
  assert.ok(illusSrc.includes("useShowImages") && illusSrc.includes("ignoreGlobalPref"));
  assert.ok(read("src/components/book/vocab/use-vocab-grid-prefs.ts").includes("visual-prefs-store"));
  assert.ok(read("src/components/book/flashcard/flashcard-illustration-toggle.tsx").includes("visual-prefs-store"));
});

test("فاز ۱.۵ و ۱.۶: کش آفلاین ATLAS_CACHE در sw.js، بازیابی online و سقف خطوط فایل‌های فاز ۱", () => {
  const swSrc = read("public/sw.js");
  assert.ok(swSrc.includes('ATLAS_CACHE = "visionone-atlas-v1"') && swSrc.includes("ATLAS_CACHE_LIMIT = 350"));
  assert.ok(swSrc.includes("key !== ATLAS_CACHE") && swSrc.includes("handleAtlasIndex") && swSrc.includes("handleAtlasAsset"));
  const atlasIdx = swSrc.indexOf("request.url.startsWith(ATLAS_PREFIX)");
  const sameOriginIdx = swSrc.indexOf("if (url.origin !== self.location.origin) return;");
  assert.ok(atlasIdx > 0 && sameOriginIdx > atlasIdx);

  const hookSrc = read("src/hooks/use-word-atlas-image.ts");
  assert.ok(hookSrc.includes("FAILED_CACHE_TTL_MS = 60_000"));
  assert.ok(hookSrc.includes("new Map<string, number>()") && hookSrc.includes('window.addEventListener("online"'));

  const budgets: [string, number][] = [
    ["src/lib/word-atlas/matcher.ts", 160],
    ["src/lib/word-atlas/resolver.ts", 195],
    ["src/lib/visual-prefs-store.ts", 110],
    ["src/hooks/use-word-atlas-image.ts", 155],
    ["src/components/book/atlas/vocab-illustration.tsx", 130],
    ["src/components/book/vocab/use-vocab-grid-prefs.ts", 95],
    ["src/components/book/flashcard/flashcard-illustration-toggle.tsx", 130],
    ["src/lib/__tests__/visual-vocab-v2-phase1.test.ts", 170],
  ];
  for (const [rel, maxLines] of budgets) {
    const count = read(rel).split("\n").length;
    assert.ok(count <= maxLines, `${rel} has ${count} lines (budget <= ${maxLines})`);
  }
});
