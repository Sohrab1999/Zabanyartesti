import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { resolveBestPhonetic } from "../word-clean";
import { lemmatizeCandidates, resolveWordAtlasMedia, toAtlasSlug } from "../word-atlas/resolver";
import { buildDictionaryLookupFallback } from "./ai-lookup-fallback";
import { resolveBookDictionaryEntries } from "./book-dict-fallback";
import { lookupLocalUniversalEntry, suggestDictionaryWords } from "./local-aggregator";
import { extractReadingBilingualExamples, rankAndSortSenses } from "./local-aggregator-enrich";
import { normFa, normalizeFaDisplay } from "./local-aggregator-suggest";
import { formatPosContextFa, formatRegisterLabelFa } from "./pedagogical-notes";
import type { UniversalDictEntry } from "./types";

describe("فاز ۲ — زیرساخت دیکشنری جامع و موتور تطبیق Word Atlas", () => {
  it("اسلاگ استاندارد Word Atlas و استثناهای املایی را درست می‌سازد", () => {
    assert.equal(toAtlasSlug("order (n)"), "order");
    assert.equal(toAtlasSlug("post office"), "post-office");
    assert.equal(toAtlasSlug("ZIP code"), "zipcode");
    assert.equal(toAtlasSlug("tiger ((ببر))"), "tiger");
  });

  it("ریشه‌یابی (Lemmatization) و نگاشت مشتقات به تصاویر Word Atlas را انجام می‌دهد", () => {
    const cands = lemmatizeCandidates("endangered");
    assert.ok(cands.includes("endangered"));
    assert.ok(cands.includes("danger"));

    const media = resolveWordAtlasMedia("protect");
    assert.ok(media, "مدخل protect باید تصویر و متادیتا داشته باشد");
    assert.equal(media.atlasSlug, "protect");
    assert.equal(media.cefr, "A2");
    assert.ok(media.imageUrl.endsWith("/img/protect.webp"));
    assert.ok(media.thumbUrl.endsWith("/thumb/protect.webp"));
    assert.ok(media.synonyms.includes("save"));
    assert.ok(media.antonyms.includes("harm"));
    assert.ok(media.wordFamily.some((f) => f.word === "protection"));
  });

  it("تجمیع‌گر ۱۱ کتاب، مدخل کامل واژهٔ انگلیسی را با حضور در پایه‌ها و خانوادهٔ کلمات می‌سازد", async () => {
    const entry = await lookupLocalUniversalEntry("protect");
    assert.ok(entry, "مدخل protect باید در بانک ۱۱ کتاب یافت شود");
    assert.equal(entry.headword, "protect");
    assert.ok(entry.senses.length > 0, "باید حداقل یک معنی/تعریف داشته باشد");
    assert.ok(entry.bookOccurrences.length >= 1, "باید حضور در کتاب‌های درسی ثبت شده باشد");
    assert.ok(entry.synonyms.includes("save"));
    assert.ok(entry.wordFamily.length > 0);
    assert.ok(entry.imageUrl?.includes("/img/protect.webp"));
  });

  it("جست‌وجوی مستقیم با معنی فارسی، مدخل انگلیسی متناظر را برمی‌گرداند", async () => {
    const entry = await lookupLocalUniversalEntry("محافظت");
    assert.ok(entry, "جست‌وجوی فارسی «محافظت» باید مدخل انگلیسی را پیدا کند");
    assert.ok(entry.senses.some((s) => s.meaningFa.includes("محافظت")));
  });

  it("فرم‌های افعال بی‌قاعده را به ریشه و جدول صرف فعل متصل می‌کند", async () => {
    const entry = await lookupLocalUniversalEntry("went");
    assert.ok(entry, "فرم گذشتهٔ went باید در بانک ۱۱ کتاب شناخته شود");
    assert.ok(entry.irregularForms, "باید جدول صرف فعل بی‌قاعده داشته باشد");
    assert.equal(entry.irregularForms.base, "go");
  });

  it("پیشنهاددهندهٔ خودکار دوطرفه (انگلیسی، فارسی و غلط تایپی Fuzzy) کار می‌کند", async () => {
    const enSuggestions = await suggestDictionaryWords("prot", 6);
    assert.ok(enSuggestions.some((s) => s.headword === "protect"));

    const faSuggestions = await suggestDictionaryWords("محافظت", 6);
    assert.ok(faSuggestions.length > 0, "باید برای تایپ فارسی پیشنهاد برگرداند");
    assert.equal(faSuggestions[0]?.matchKind, "persian");

    const fuzzySuggestions = await suggestDictionaryWords("protcet", 6);
    assert.ok(
      fuzzySuggestions.some((s) => s.headword === "protect" || s.matchKind === "fuzzy"),
      "غلط املایی جزئی باید به واژهٔ درست پیشنهاد دهد",
    );
  });

  it("فاز ۰ — برچسب درس را از phonetic جدا می‌کند، متن فارسی را نرمال می‌کند و مثال قالبی نمی‌سازد", async () => {
    assert.equal(resolveBestPhonetic("story", "داستان ۱"), "");
    assert.equal(resolveBestPhonetic("protect", "/prəˈtekt/"), "/prəˈtekt/");

    assert.equal(normalizeFaDisplay("كتابِ  مي‌خوانم"), "کتاب می‌خوانم");
    assert.equal(normFa("كتابِ  مي‌خوانم"), "کتاب می خوانم");

    const { entries } = resolveBookDictionaryEntries(
      [],
      [{ word: "brave", pos: "adj.", meaning: "شجاعِ دلير", lesson: 1, lessonLabel: "داستان ۱", phonetic: "داستان ۱" }],
      [],
    );
    assert.ok(!entries[0]?.phonetic.includes("داستان"), "برچسب فارسی درس نباید در phonetic باقی بماند");
    assert.ok(entries[0]?.phonetic === "" || entries[0]?.phonetic === "/breɪv/");
    assert.equal(entries[0]?.lessonLabel, "داستان ۱");
    assert.equal(entries[0]?.definition, "شجاع دلیر");

    const entry = await lookupLocalUniversalEntry("protect");
    assert.ok(entry);
    const completeSense = entry.senses.find((s) => s.meaningFa && s.definitionEn);
    assert.ok(completeSense, "معنی فارسی و تعریف انگلیسی هم‌نقش باید در یک مدخل جفت شوند");

    const fallbackInBook = await buildDictionaryLookupFallback("protect");
    assert.ok(fallbackInBook);
    const serialized = JSON.stringify(fallbackInBook);
    assert.ok(!serialized.includes("We often use"));
    assert.ok(!serialized.includes("کاربرد «"));
    assert.ok(!serialized.includes("in context"));

    const fallbackOutBook = await buildDictionaryLookupFallback("serendipityxyz");
    assert.ok(fallbackOutBook);
    assert.equal(fallbackOutBook.senses[0]?.examples.length, 0);
    assert.equal(fallbackOutBook.senses[0]?.definitionEn, "");
  });

  it("فاز ۲ — مثال دوزبانه از ریدینگ‌ها، رتبه‌بندی معانی چندگانه، نکات آموزشی و معنی مترادف‌ها", async () => {
    const bilingual = extractReadingBilingualExamples(
      [
        {
          id: "r1",
          lesson: 1,
          title: "Saving Wildlife",
          titleFa: "حفظ حیات وحش",
          source: "کتاب درسی",
          paragraphs: [
            {
              en: "We must protect endangered animals. They need safe homes.",
              fa: "ما باید از حیوانات در معرض خطر محافظت کنیم. آن‌ها به خانه‌های امن نیاز دارند.",
            },
          ],
        },
      ],
      "انگلیسی دهم",
      "protect",
    );
    assert.equal(bilingual.length, 1);
    assert.equal(bilingual[0]?.en, "We must protect endangered animals.");
    assert.equal(bilingual[0]?.fa, "ما باید از حیوانات در معرض خطر محافظت کنیم.");
    assert.equal(bilingual[0]?.sourceLabel, "انگلیسی دهم · درس ۱");

    assert.equal(formatPosContextFa("v."), "در مقام فعل");
    assert.equal(formatRegisterLabelFa("formal"), "رسمی");

    const poly: UniversalDictEntry = {
      headword: "book",
      senses: [
        { pos: "v.", meaningFa: "", definitionEn: "to reserve a seat", examples: [] },
        { pos: "n.", meaningFa: "کتاب", definitionEn: "written pages bound together", examples: [{ en: "Read a good book.", fa: "یک کتاب خوب بخوان." }] },
      ],
      synonyms: [],
      antonyms: [],
      collocations: [],
      wordFamily: [],
      bookOccurrences: [],
    };
    rankAndSortSenses(poly);
    assert.equal(poly.senses[0]?.meaningFa, "کتاب");
    assert.equal(poly.senses[0]?.contextHintFa, "در مقام اسم");
    assert.equal(poly.senses[1]?.contextHintFa, "در مقام فعل");

    const protectEntry = await lookupLocalUniversalEntry("protect");
    assert.ok(protectEntry);
    assert.ok(protectEntry.senses.some((s) => s.pattern?.includes("protect")), "باید الگوی حرف اضافه داشته باشد");
    assert.ok(protectEntry.senses.some((s) => s.usageNoteFa), "باید توضیح کاربرد فارسی داشته باشد");
    assert.ok(protectEntry.synonymGlosses?.save, "باید معنی فارسی واقعی مترادف save از بانک ۱۱ کتاب بازیابی شود");

    const countLines = (path: string) => readFileSync(path, "utf8").split("\n").length - 1;
    assert.ok(countLines("src/lib/dictionary/local-aggregator.ts") <= 200);
    assert.ok(countLines("src/components/book/dictionary/universal-entry-card.tsx") <= 180);
    assert.ok(countLines("src/components/book/dictionary/word-relations-panel.tsx") <= 200);
  });
});
