import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { performance } from "node:perf_hooks";
import { BOOKS, loadBookData } from "@/data/books/registry";
import { synthesizeEnglishIpa } from "../vocab-enricher";
import { formatBookBadgeLabel } from "./book-labels";
import { resolveCollocationMeaningFa } from "./collocation-glosses";
import { fastSuggestDictionaryWords, resetFastSuggestCache } from "./fast-suggest-index";
import {
  isLocalUniversalIndexReady,
  listLocalUniversalEntries,
  lookupLocalUniversalEntry,
  resetLocalUniversalIndexCache,
  suggestDictionaryWords,
  warmupLocalUniversalIndex,
} from "./local-aggregator";
import { PERSIAN_RE } from "./local-aggregator-suggest";
import { buildEntryMatchPattern } from "./phrase-matcher";

const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");

describe("فاز ۶ — مجموعه تست جامع ممیزی دیکشنری و کارایی (dictionary-audit-guards)", () => {
  it("۱. کارایی Cold Start: پیشنهاددهندهٔ سبک بدون بارگذاری ریدینگ‌ها زیر ۴۰۰ms پاسخ می‌دهد و گرم‌سازی پس‌زمینه فعال است", async () => {
    resetLocalUniversalIndexCache();
    // گرم‌سازی ماژول‌های خام کتاب و سپس سنجش ساخت مجدد ایندکس سبک از صفر
    await fastSuggestDictionaryWords("co", 8);
    assert.equal(isLocalUniversalIndexReady(), false, "fastSuggest باید مستقل از ساخت ایندکس سنگین ریدینگ‌ها باشد");

    resetFastSuggestCache();
    const t0 = performance.now();
    const suggestions = await fastSuggestDictionaryWords("comb", 8);
    const suggestBuildMs = performance.now() - t0;
    assert.ok(suggestions.some((s) => s.headword === "comb"), "comb must be suggested");
    assert.ok(suggestBuildMs < 400, `ساخت ایندکس سبک پیشنهاددهنده بیش از ۴۰۰ms طول کشید (${Math.round(suggestBuildMs)}ms)`);

    const faSuggestions = await fastSuggestDictionaryWords("شانه", 8);
    assert.ok(faSuggestions.length > 0, "پیشنهاد فارسی در ایندکس سبک باید کار کند");

    // پس از گرم‌سازی کامل، جست‌وجوی مدخل باید بسیار سریع (زیر ۲۵ms) باشد
    await warmupLocalUniversalIndex();
    assert.equal(isLocalUniversalIndexReady(), true);
    const t1 = performance.now();
    const comb = await lookupLocalUniversalEntry("comb");
    const warmMs = performance.now() - t1;
    assert.ok(comb, "comb entry must resolve");
    assert.ok(warmMs < 25, `جست‌وجوی گرم بیش از ۲۵ms طول کشید (${warmMs.toFixed(1)}ms)`);

    const routedSuggest = await suggestDictionaryWords("enou", 8);
    assert.ok(routedSuggest.some((s) => s.headword === "enough"));

    // قلاب گرم‌سازی سرور در instrumentation.ts و عدم مسدودسازی suggest در route.ts
    assert.match(read("src/instrumentation.ts"), /warmupLocalUniversalIndex/);
    const route = read("src/app/api/dictionary-lookup/route.ts");
    assert.match(route, /if\s*\(mode === "suggest"\)\s*\{\s*void ensureWordAtlasIndex/);
  });

  it("۲. کارنامهٔ کیفیت داده: صفر نشت فارسی در definitionEn، صفر تطبیق زیررشته‌ای غلط، صفر آوانگار جعلی", async () => {
    const entries = await listLocalUniversalEntries();
    assert.ok(entries.length >= 4500, `expected >= 4500 universal entries, got ${entries.length}`);

    let defEnHasPersian = 0;
    let missingCefr = 0;
    let missingRelGloss = 0;
    let missingCollocFa = 0;

    for (const entry of entries) {
      if (!entry.cefr) missingCefr += 1;
      for (const s of entry.senses) {
        if (s.definitionEn && PERSIAN_RE.test(s.definitionEn)) defEnHasPersian += 1;
      }
      for (const syn of entry.synonyms) {
        if (!entry.synonymGlosses?.[syn]) missingRelGloss += 1;
      }
      for (const ant of entry.antonyms) {
        if (!entry.antonymGlosses?.[ant]) missingRelGloss += 1;
      }
      for (const col of entry.collocations) {
        if (!col.meaningFa) missingCollocFa += 1;
      }
    }

    assert.equal(defEnHasPersian, 0, "نشت فارسی در definitionEn باید دقیقاً صفر باشد");
    assert.equal(missingCefr, 0, "پوشش سطح CEFR باید ۱۰۰٪ باشد");
    assert.equal(missingRelGloss, 0, "پوشش معنی فارسی کوتاه برای مترادف‌ها/متضادها باید ۱۰۰٪ باشد");
    assert.equal(missingCollocFa, 0, "پوشش معنی فارسی هم‌آیندها باید ۱۰۰٪ باشد");

    // تطبیق زیررشته‌ای غلط باید صفر باشد
    const badPairs: Array<[string, string]> = [
      ["comb", "Culture is a combination of thoughts and feelings."],
      ["too", "She went to the dentist because of a terrible toothache."],
      ["under", "I cannot understand what you mean."],
      ["pen", "He opened the window slowly."],
    ];
    for (const [word, sentence] of badPairs) {
      const pat = buildEntryMatchPattern(word);
      assert.ok(pat, `pattern missing for ${word}`);
      assert.equal(pat.regex.test(sentence), false, `false substring match: ${word} -> ${sentence}`);
    }

    // هیچ آوانگار جعلی تولید نشود
    assert.equal(synthesizeEnglishIpa("cut it in half"), "");
    assert.equal(synthesizeEnglishIpa("xyzqwertyfakeword"), "");
    assert.notEqual(synthesizeEnglishIpa("enough"), "/enaugh/");
  });

  it("۳. تفکیک آوانگار UK/US، یکدستی نام ۱۱ کتاب و پوشش هم‌آیندهای کلیدی", async () => {
    const comb = await lookupLocalUniversalEntry("comb");
    assert.ok(comb);
    assert.equal(comb.phoneticUk, "/kəʊm/");
    assert.equal(comb.phoneticUs, "/koʊm/");
    assert.ok(comb.senses.length <= 2, "حس‌های تکراری comb باید ادغام شده باشند");
    assert.ok(resolveCollocationMeaningFa("comb your hair"), "comb your hair باید معنی فارسی داشته باشد");
    assert.ok(resolveCollocationMeaningFa("a fine-toothed comb"), "a fine-toothed comb باید معنی فارسی داشته باشد");
    assert.ok(resolveCollocationMeaningFa("comb through"), "comb through باید معنی فارسی داشته باشد");

    const enough = await lookupLocalUniversalEntry("enough");
    assert.ok(enough?.phoneticUk?.includes("ɪˈnʌf"), `enough UK IPA must be /ɪˈnʌf/, got ${enough?.phoneticUk}`);

    for (const b of BOOKS) {
      assert.ok(formatBookBadgeLabel(b.id).length >= 4);
    }

    // بررسی سرعت و سلامت غنی‌سازی کتاب‌ها (بهینه‌سازی O(1) در vocab-enricher)
    const hillElem = await loadBookData("hill-elem");
    assert.ok(hillElem);
    const elemEnough = hillElem.dictionary.find((d) => d.word.toLowerCase() === "enough");
    assert.ok(elemEnough && !elemEnough.phonetic?.includes("enaugh"));
    const elemCut = hillElem.dictionary.find((d) => d.word.toLowerCase() === "cut it in half");
    assert.ok(elemCut && !elemCut.phonetic?.includes("kut it"));
  });

  it("۴. استانداردهای معماری (سقف <= ۲۰۰ خط و بدون rounded-full در UI) در همهٔ ماژول‌های کلیدی دیکشنری", () => {
    const files: Record<string, number> = {
      "src/instrumentation.ts": 50,
      "src/data/books/registry.ts": 200,
      "src/lib/vocab-enricher.ts": 200,
      "src/lib/dictionary/fast-suggest-index.ts": 200,
      "src/lib/dictionary/local-aggregator.ts": 200,
      "src/lib/dictionary/local-aggregator-enrich.ts": 200,
      "src/lib/dictionary/local-aggregator-suggest.ts": 200,
      "src/lib/dictionary/bilingual-corpus.ts": 200,
      "src/lib/dictionary/book-labels.ts": 200,
      "src/lib/dictionary/entry-merge.ts": 200,
      "src/lib/dictionary/collocation-glosses.ts": 200,
      "src/lib/dictionary/relation-gloss-lexicon.ts": 200,
      "src/lib/dictionary/cefr-topic-resolver.ts": 200,
      "src/app/api/dictionary-lookup/route.ts": 200,
      "src/components/book/dictionary-view.tsx": 155,
      "src/components/book/dictionary/use-universal-dict-lookup.ts": 150,
      "src/components/book/dictionary/word-book-badges.tsx": 140,
      "src/components/book/dictionary/universal-entry-card.tsx": 180,
      "src/components/book/dictionary/book-dict-filter-bar.tsx": 200,
      "src/components/book/dictionary/book-dict-grid.tsx": 200,
      "src/components/book/dictionary/clickable-example-text.tsx": 200,
      "src/components/book/dictionary/word-relations-panel.tsx": 200,
      "src/components/book/dictionary/interactive-example-row.tsx": 200,
    };

    for (const [rel, max] of Object.entries(files)) {
      const src = read(rel);
      const count = src.split("\n").length;
      assert.ok(count <= max, `${rel} exceeded ceiling: ${count} > ${max}`);
      if (rel.startsWith("src/components/")) {
        assert.ok(!src.includes("rounded-full"), `${rel} violates Anti-Pill discipline (rounded-full found)`);
      }
    }
  });
});
