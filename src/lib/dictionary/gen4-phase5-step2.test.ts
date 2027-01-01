import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  OFFLINE_TRANSLATE_BADGE_LABEL,
  buildOfflineFallbackEntry,
  detectQueryLanguage,
  isFreeSentenceQuery,
  parseSafeBoldSegments,
  resolveExampleTranslationWithFallback,
  resolveLookupWithOfflineFallback,
  stripBoldTags,
  wrapTargetWordWithBold,
} from "./tiny-translate-fallback";
import type { UniversalDictEntry } from "./types";

const ROOT = process.cwd();
const readSource = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const countLines = (rel: string) => readSource(rel).split(/\r?\n/).length;

const MOCK_BOOK_ENTRY: UniversalDictEntry = {
  headword: "protect",
  normalizedKey: "protect",
  senses: [{ pos: "verb", meaningFa: "محافظت کردن", examples: [] }],
  synonyms: [], antonyms: [], collocations: [], wordFamily: [], bookOccurrences: [],
  source: "book",
};

test("free sentence detection distinguishes sentences from words/collocations and preserves <b> safely", () => {
  assert.equal(detectQueryLanguage("We should protect nature."), "en");
  assert.equal(detectQueryLanguage("ما باید از طبیعت محافظت کنیم."), "fa");

  assert.equal(isFreeSentenceQuery("protect"), false);
  assert.equal(isFreeSentenceQuery("make a decision"), false);
  assert.equal(isFreeSentenceQuery("تصمیم گرفتن"), false);
  assert.equal(isFreeSentenceQuery("We must protect wild animals in Iran."), true);
  assert.equal(isFreeSentenceQuery("ما باید از حیوانات وحشی محافظت کنیم."), true);

  const wrapped = wrapTargetWordWithBold("We must protect nature together.", "protect");
  assert.equal(wrapped, "We must <b>protect</b> nature together.");

  const segs = parseSafeBoldSegments("ما باید از طبیعت <b>محافظت</b> کنیم <script>x</script>");
  assert.deepEqual(segs, [
    { text: "ما باید از طبیعت ", bold: false },
    { text: "محافظت", bold: true },
    { text: " کنیم x", bold: false },
  ]);
  assert.equal(stripBoldTags("این یک <b>مثال</b> است"), "این یک مثال است");
});

test("example translation fallback follows strict 3-tier priority: 11-book bank -> cache/AI -> TinyTranslate with <b>", async () => {
  let serverCalls = 0;
  let offlineCalls = 0;

  // لایه ۱: بانک ۱۱ کتاب (بدون تماس با سرور یا TinyTranslate)
  const tier1 = await resolveExampleTranslationWithFallback({
    sentence: "We protect the forest.",
    headword: "protect",
    bookFa: "ما از جنگل محافظت می‌کنیم.",
    isOfflineReady: true,
    fetchServerTranslation: async () => { serverCalls++; return { ok: true, fa: "server" }; },
    translateOffline: async () => { offlineCalls++; return "offline"; },
  });
  assert.deepEqual(tier1, { ok: true, fa: "ما از جنگل محافظت می‌کنیم.", origin: "book-bank" });
  assert.equal(serverCalls, 0);
  assert.equal(offlineCalls, 0);

  // لایه ۲: کش/هوش مصنوعی سرور وقتی مثال در بانک کتاب نیست
  const tier2 = await resolveExampleTranslationWithFallback({
    sentence: "She adopted a new strategy.",
    headword: "adopt",
    isOfflineReady: true,
    fetchServerTranslation: async () => { serverCalls++; return { ok: true, fa: "او راهبرد جدیدی برگزید." }; },
    translateOffline: async () => { offlineCalls++; return "offline"; },
  });
  assert.deepEqual(tier2, { ok: true, fa: "او راهبرد جدیدی برگزید.", origin: "cache-ai" });
  assert.equal(serverCalls, 1);
  assert.equal(offlineCalls, 0);

  // لایه ۳: TinyTranslate آفلاین هنگام قطع اینترنت یا سهمیهٔ سرور با حفظ تگ <b>
  let sentToTiny = "";
  const tier3 = await resolveExampleTranslationWithFallback({
    sentence: "They protect endangered species.",
    headword: "protect",
    isOnline: false,
    isOfflineReady: true,
    fetchServerTranslation: async () => { throw new Error("offline"); },
    translateOffline: async (txt) => {
      offlineCalls++;
      sentToTiny = txt;
      return "آن‌ها از گونه‌های در معرض خطر <b>محافظت</b> می‌کنند.";
    },
  });
  assert.equal(sentToTiny, "They <b>protect</b> endangered species.");
  assert.equal(tier3.ok, true);
  if (tier3.ok) {
    assert.equal(tier3.origin, "tinytranslate");
    assert.ok(tier3.fa.includes("<b>محافظت</b>"));
  }
  assert.equal(offlineCalls, 1);
});

test("lookup fallback follows 11-book -> cache/AI -> TinyTranslate and handles free EN/FA sentences", async () => {
  // لایه ۱: مدخل کتاب همیشه اولویت دارد
  const fromBook = await resolveLookupWithOfflineFallback({
    query: "protect",
    isOfflineReady: true,
    fetchBookEntry: async () => MOCK_BOOK_ENTRY,
    fetchAiOrCacheEntry: async () => { throw new Error("should not call"); },
    translateOffline: async () => { throw new Error("should not call"); },
  });
  assert.equal(fromBook.kind, "entry");
  if (fromBook.kind === "entry") assert.equal(fromBook.origin, "book-bank");

  // جملهٔ آزاد انگلیسی → ترجمهٔ آفلاین TinyTranslate
  const enSent = await resolveLookupWithOfflineFallback({
    query: "How can we save water at home?",
    isOfflineReady: true,
    fetchBookEntry: async () => null,
    fetchAiOrCacheEntry: async () => ({ ok: false }),
    translateOffline: async (_t, src, tgt) => (src === "en" && tgt === "fa" ? "چگونه می‌توانیم در خانه آب صرفه‌جویی کنیم؟" : ""),
  });
  assert.equal(enSent.kind, "sentence");
  if (enSent.kind === "sentence") {
    assert.equal(enSent.sentence.origin, "tinytranslate");
    assert.equal(enSent.sentence.srcLang, "en");
    assert.equal(enSent.sentence.tgtLang, "fa");
  }

  // حالت قطع اینترنت برای تک‌واژه → مدخل پشتیبان با برچسب شفاف TinyTranslate
  const offlineWord = await resolveLookupWithOfflineFallback({
    query: "resilience",
    isOnline: false,
    isOfflineReady: true,
    fetchBookEntry: async () => null,
    fetchAiOrCacheEntry: async () => ({ ok: false }),
    translateOffline: async () => "تاب‌آوری",
  });
  assert.equal(offlineWord.kind, "entry");
  if (offlineWord.kind === "entry") {
    assert.equal(offlineWord.origin, "tinytranslate");
    assert.equal(offlineWord.entry.senses[0].meaningFa, "تاب‌آوری");
    assert.equal(offlineWord.entry.senses[0].contextHintFa, OFFLINE_TRANSLATE_BADGE_LABEL);
  }

  const faEntry = buildOfflineFallbackEntry("تاب‌آوری", "resilience", "fa");
  assert.equal(faEntry.headword, "resilience");
  assert.equal(faEntry.senses[0].meaningFa, "تاب‌آوری");
});

test("Step 5.2 guards: UI wiring, transparent TinyTranslate label, Zero-Pill, >=11px, and line ceilings", () => {
  const dictViewSrc = readSource("src/components/book/dictionary-view.tsx");
  const exampleRowSrc = readSource("src/components/book/dictionary/interactive-example-row.tsx");
  const sentCardSrc = readSource("src/components/book/dictionary/offline-sentence-card.tsx");

  assert.ok(dictViewSrc.includes("<OfflineSentenceCard"));
  assert.ok(exampleRowSrc.includes("resolveExampleTranslationWithFallback"));
  assert.ok(exampleRowSrc.includes("OFFLINE_TRANSLATE_BADGE_LABEL"));
  assert.ok(sentCardSrc.includes("OFFLINE_TRANSLATE_BADGE_LABEL"));
  assert.equal(sentCardSrc.includes("dangerouslySetInnerHTML"), false);
  assert.equal(sentCardSrc.includes("rounded-full"), false, "Zero-Pill violated in offline-sentence-card.tsx");
  assert.equal(/text-\[(?:[0-9]|10)px\]/.test(sentCardSrc), false, "Font < 11px in offline-sentence-card.tsx");

  assert.ok(countLines("src/components/book/dictionary-view.tsx") <= 155, "dictionary-view.tsx > 155");
  assert.ok(countLines("src/components/book/dictionary/use-universal-dict-lookup.ts") <= 150, "use-universal-dict-lookup.ts > 150");
  assert.ok(countLines("src/components/book/dictionary/interactive-example-row.tsx") <= 200, "interactive-example-row.tsx > 200");
  assert.ok(countLines("src/components/book/dictionary/offline-sentence-card.tsx") <= 200, "offline-sentence-card.tsx > 200");
  assert.ok(countLines("src/lib/dictionary/tiny-translate-fallback.ts") <= 200, "tiny-translate-fallback.ts > 200");
  assert.ok(countLines("src/lib/dictionary/gen4-phase5-step2.test.ts") <= 200, "gen4-phase5-step2.test.ts > 200");
});
