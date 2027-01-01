import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { BOOKS } from "@/data/books/registry";
import { formatBookBadgeLabel } from "./book-labels";
import { mergeEnrichmentIntoEntry, shouldHighlightAiEnrichCta } from "./entry-merge";
import { lookupLocalUniversalEntry } from "./local-aggregator";
import type { UniversalDictEntry } from "./types";

const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");

describe("فاز ۵ ممیزی دیکشنری — ارگونومی دسکتاپ/موبایل، یکدستی نام‌گذاری، ادغام بدون اتلاف و Active Recall", () => {
  it("۱. نام‌گذاری کتاب‌ها با formatBookBadgeLabel برای همهٔ ۱۱ کتاب یکدست و ثابت است", async () => {
    assert.equal(BOOKS.length, 11);
    const seen = new Set<string>();
    for (const book of BOOKS) {
      const label = formatBookBadgeLabel(book.id);
      assert.ok(label.length >= 4, `label too short for ${book.id}: ${label}`);
      assert.ok(!seen.has(label), `duplicate book label: ${label}`);
      seen.add(label);
    }
    assert.equal(formatBookBadgeLabel("hill-inter"), "Intermediate Steps (متوسط)");
    assert.equal(formatBookBadgeLabel("collocations"), "۱۰۰۰ کالوکیشن");
    assert.equal(formatBookBadgeLabel(null), "کتاب فعال");

    assert.match(read("src/lib/dictionary/local-aggregator.ts"), /formatBookBadgeLabel/);
    assert.match(read("src/components/book/dictionary/word-book-badges.tsx"), /formatBookBadgeLabel/);
    assert.match(read("src/components/book/dictionary/book-dict-grid.tsx"), /formatBookBadgeLabel/);

    const comb = await lookupLocalUniversalEntry("comb");
    assert.ok(comb, "comb entry must exist");
    for (const occ of comb.bookOccurrences) {
      const expected = formatBookBadgeLabel(occ.bookId);
      assert.equal(occ.gradeLabel, expected, `occ.gradeLabel mismatch for ${occ.bookId}`);
      assert.equal(occ.bookTitle, expected, `occ.bookTitle mismatch for ${occ.bookId}`);
    }
  });

  it("۲. ادغام هوش مصنوعی (mergeEnrichmentIntoEntry) بدون اتلاف است و CTA هوشمند فقط هنگام کمبود برجسته می‌شود", () => {
    const base: UniversalDictEntry = {
      headword: "comb",
      normalized: "comb",
      phoneticUk: "/kəʊm/",
      phoneticUs: "/koʊm/",
      senses: [
        {
          pos: "n.",
          meaningFa: "شانه (برای موی سر)",
          definitionEn: "",
          examples: [{ en: "Her comb was on the table.", fa: "شانه‌اش روی میز بود.", sourceLabel: "Intermediate Steps (متوسط) · درس ۸" }],
        },
      ],
      synonyms: ["brush"],
      synonymGlosses: { brush: "برس" },
      antonyms: [],
      collocations: [{ phrase: "comb your hair", meaningFa: "موهایت را شانه بزن" }],
      wordFamily: [],
      bookOccurrences: [{ bookId: "hill-inter", bookTitle: "Intermediate Steps (متوسط)", gradeLabel: "Intermediate Steps (متوسط)", lesson: 8, meaningFa: "شانه" }],
      source: "local",
    };

    const merged = mergeEnrichmentIntoEntry(base, {
      phoneticUs: "/koʊm/",
      senses: [
        {
          pos: "v.",
          meaningFa: "شانه زدن",
          definitionEn: "to tidy hair with a comb",
          usageNoteFa: "حرف b در comb تلفظ نمی‌شود.",
          examples: [{ en: "Comb your hair before school.", fa: "قبل از مدرسه موهایت را شانه بزن." }],
        },
      ],
      synonyms: ["brush", "groom"],
      synonymGlosses: { groom: "مرتب کردن" },
      collocations: [{ phrase: "comb your hair", meaningFa: "شانه زدن مو" }, { phrase: "fine-toothed comb", meaningFa: "شانهٔ دندانه‌ریز" }],
    });

    assert.equal(merged.source, "hybrid");
    assert.equal(merged.senses.length, 2, "must preserve base sense and append new AI sense");
    assert.equal(merged.senses[0].examples[0].sourceLabel, "Intermediate Steps (متوسط) · درس ۸", "must preserve 11-book sourceLabel");
    assert.deepEqual(merged.bookOccurrences, base.bookOccurrences, "must preserve bookOccurrences");
    assert.equal(merged.synonymGlosses?.brush, "برس", "must keep local synonym gloss");
    assert.equal(merged.synonymGlosses?.groom, "مرتب کردن", "must merge AI synonym gloss");
    assert.equal(merged.collocations.length, 2, "must deduplicate and append collocations");
    assert.equal(merged.collocations[0].meaningFa, "موهایت را شانه بزن", "must keep base bilingual collocation");
    assert.equal(merged.senses[1].usageNoteFa, "حرف b در comb تلفظ نمی‌شود.");

    assert.equal(shouldHighlightAiEnrichCta(base), true, "incomplete local entry should highlight CTA");
    assert.equal(shouldHighlightAiEnrichCta(merged), false, "hybrid entry should not highlight CTA");

    const richLocal: UniversalDictEntry = {
      ...base,
      senses: [{ ...base.senses[0], definitionEn: "a flat strip with teeth for arranging hair" }],
      synonyms: ["brush", "groom"],
    };
    assert.equal(shouldHighlightAiEnrichCta(richLocal), false, "rich local entry should not highlight CTA");

    assert.match(read("src/app/api/dictionary-lookup/route.ts"), /mergeEnrichmentIntoEntry/);
    assert.match(read("src/components/book/dictionary/use-universal-dict-lookup.ts"), /mergeEnrichmentIntoEntry/);
    assert.match(read("src/components/book/dictionary/universal-entry-card.tsx"), /shouldHighlightAiEnrichCta/);
  });

  it("۳. تفکیک فیلترها و تنظیمات نمایش در BookDictFilterBar و بهبود ارگونومی اسکرول در DictionaryView", () => {
    const filterBar = read("src/components/book/dictionary/book-dict-filter-bar.tsx");
    assert.match(filterBar, /فیلترها:/);
    assert.match(filterBar, /نمایش:/);
    assert.match(filterBar, /Captions/);
    assert.match(filterBar, /SlidersHorizontal/);
    assert.match(filterBar, /تمرین محو/);
    assert.match(filterBar, /filteredCount/);
    assert.match(filterBar, /totalCount/);

    const dictView = read("src/components/book/dictionary-view.tsx");
    assert.match(dictView, /xl:grid-cols-\[minmax\(0,1fr\)_480px\]/);
    assert.ok(!dictView.includes("xl:overflow-y-auto"), "nested desktop aside scroll trap must be removed");
    assert.match(dictView, /نمای تمام‌عرض مدخل/);
    assert.match(dictView, /نمای دو‌ستونه/);
  });

  it("۴. تعمیم Active Recall و کلیک روی کلمات مثال به BookDictGrid و LookupPopover", () => {
    const grid = read("src/components/book/dictionary/book-dict-grid.tsx");
    assert.match(grid, /ClickableExampleText/);
    assert.match(grid, /RecallableTranslation/);
    assert.match(grid, /useExampleStudyPrefs/);

    const snippet = read("src/components/book/lookup/lookup-verb-and-srs-cards.tsx");
    assert.match(snippet, /ClickableExampleText/);
    assert.match(snippet, /RecallableTranslation/);
    assert.match(snippet, /useExampleStudyPrefs/);

    const meaningTab = read("src/components/book/lookup/lookup-meaning-tab.tsx");
    assert.match(meaningTab, /QuickContextSnippet[\s\S]*headword=/);
    assert.match(meaningTab, /QuickContextSnippet[\s\S]*onSelectWord=/);
  });

  it("۵. همهٔ فایل‌های فاز ۵ سقف خطوط و استاندارد بدون کپسول (zero rounded-full) را رعایت می‌کنند", () => {
    const ceilings: Record<string, number> = {
      "src/lib/dictionary/book-labels.ts": 200,
      "src/lib/dictionary/entry-merge.ts": 200,
      "src/components/book/dictionary/clickable-example-text.tsx": 200,
      "src/lib/dictionary/enrichment-cache.ts": 200,
      "src/lib/dictionary/local-aggregator.ts": 200,
      "src/app/api/dictionary-lookup/route.ts": 200,
      "src/components/book/dictionary/use-universal-dict-lookup.ts": 150,
      "src/components/book/dictionary/word-book-badges.tsx": 140,
      "src/components/book/dictionary/book-dict-filter-bar.tsx": 200,
      "src/components/book/dictionary/book-dict-grid.tsx": 200,
      "src/components/book/dictionary-view.tsx": 155,
      "src/components/book/dictionary/universal-entry-card.tsx": 180,
      "src/components/book/lookup/lookup-verb-and-srs-cards.tsx": 200,
      "src/components/book/lookup/lookup-meaning-tab.tsx": 200,
    };

    for (const [rel, max] of Object.entries(ceilings)) {
      const src = read(rel);
      const lines = src.split("\n").length;
      assert.ok(lines <= max, `${rel} has ${lines} lines (max ${max})`);
      if (rel.includes("src/components/")) {
        assert.ok(!src.includes("rounded-full"), `${rel} must not use rounded-full`);
      }
    }
  });
});
