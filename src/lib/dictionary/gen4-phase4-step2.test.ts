import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { describe, it } from "node:test";
import { fastSuggestDictionaryWords, resetFastSuggestCache } from "./fast-suggest-index";
import { suggestDictionaryWords, warmupLocalUniversalIndex } from "./local-aggregator";
import {
  classifySuggestionEntryKind,
  normFaQuery,
  rankPersianSuggestions,
  scorePersianMatch,
  type PersianSuggestCandidate,
} from "./persian-reverse-search";

describe("فاز ۴ · گام ۴.۲ — جست‌وجوی معکوس هوشمند فارسی → انگلیسی (عبارات + هم‌آیندها + سطح CEFR)", () => {
  it("رتبه‌بندی دقیق پیشنهادهای فارسی (تطبیق دقیق ← شروع‌شونده ← عبارت/هم‌آیند) و یکتاسازی مدخل‌ها", () => {
    const candidates: PersianSuggestCandidate[] = [
      { headword: "inadvertent", meaningFa: "کار با تصمیم گرفتن عجولانه", meaningFaNorm: normFaQuery("کار با تصمیم گرفتن عجولانه"), entryKind: "word", cefr: "C1" },
      { headword: "make a decision", meaningFa: "تصمیم گرفتن", meaningFaNorm: normFaQuery("تصمیم گرفتن"), pos: "colloc.", entryKind: "collocation", cefr: "A2" },
      { headword: "decide", meaningFa: "تصمیم گرفتن، قضاوت کردن", meaningFaNorm: normFaQuery("تصمیم گرفتن، قضاوت کردن"), pos: "v.", entryKind: "word", cefr: "A2" },
      { headword: "make up one's mind", meaningFa: "تصمیم گرفتن نهایی", meaningFaNorm: normFaQuery("تصمیم گرفتن نهایی"), pos: "phr.", entryKind: "phrase", cefr: "B1" },
      { headword: "reach a decision", meaningFa: "تصمیم گرفتن پس از مشورت", meaningFaNorm: normFaQuery("تصمیم گرفتن پس از مشورت"), pos: "colloc.", entryKind: "collocation", cefr: "B2" },
      // تکراری برای بررسی حذف تکرار با حفظ بهترین رتبه
      { headword: "decide", meaningFa: "در حال تصمیم گرفتن", meaningFaNorm: normFaQuery("در حال تصمیم گرفتن"), pos: "v.", entryKind: "word", cefr: "A2" },
    ];

    const ranked = rankPersianSuggestions(candidates, "تصمیم گرفتن", 8);
    assert.equal(ranked.length, 5, "مدخل تکراری decide باید یکتاسازی شود");
    assert.equal(ranked[0]?.headword, "decide", "تطبیق دقیق روی معادل واژه باید در رتبه اول باشد");
    assert.equal(ranked[0]?.entryKind, "word");
    assert.equal(ranked[1]?.headword, "make a decision", "تطبیق دقیق هم‌آیند باید بلافاصله بعد از واژه دقیق بیاید");
    assert.equal(ranked[1]?.entryKind, "collocation");
    assert.equal(ranked[2]?.headword, "make up one's mind", "شروع‌شوندهٔ عبارت باید قبل از شروع‌شوندهٔ هم‌آیند باشد");
    assert.equal(ranked[2]?.entryKind, "phrase");
    assert.equal(ranked[3]?.headword, "reach a decision");
    assert.equal(ranked[4]?.headword, "inadvertent", "تطبیق زیررشته‌ای میانی باید در انتها قرار گیرد");

    assert.equal(scorePersianMatch(normFaQuery("شانه زدن مو"), normFaQuery("شانه زدن"), "collocation"), 3);
    assert.equal(classifySuggestionEntryKind("protect", "v."), "word");
    assert.equal(classifySuggestionEntryKind("take care of", "phr."), "phrase");
    assert.equal(classifySuggestionEntryKind("make a decision", "colloc.", true), "collocation");
  });

  it("شاخهٔ سریع fast-suggest-index: جست‌وجوی «تصمیم گرفتن» و «شانه زدن» همراه با هم‌آیند، CEFR و سرعت Cold Start زیر ۴۰۰ms", async () => {
    await fastSuggestDictionaryWords("test", 4);
    resetFastSuggestCache();
    const t0 = performance.now();
    const decisionHits = await fastSuggestDictionaryWords("تصمیم گرفتن", 8);
    const elapsedMs = performance.now() - t0;

    assert.ok(elapsedMs < 400, `Cold Start fast-suggest با هم‌آیندها بیش از ۴۰۰ms شد (${Math.round(elapsedMs)}ms)`);
    assert.ok(decisionHits.length >= 2, "برای «تصمیم گرفتن» باید چند معادل انگلیسی برگردد");
    assert.ok(
      decisionHits.some((s) => s.headword === "make a decision" && s.entryKind === "collocation"),
      "هم‌آیند make a decision باید در پیشنهادهای «تصمیم گرفتن» باشد",
    );
    assert.ok(decisionHits.every((s) => Boolean(s.cefr && s.entryKind)), "همه پیشنهادهای فارسی باید CEFR و entryKind داشته باشند");

    const combHits = await fastSuggestDictionaryWords("شانه زدن", 8);
    assert.ok(
      combHits.some((s) => s.headword === "comb your hair" && s.entryKind === "collocation"),
      "هم‌آیند comb your hair باید با جست‌وجوی «شانه زدن» پیشنهاد شود",
    );
  });

  it("شاخهٔ کامل local-aggregator-suggest: جست‌وجو در معانی، عبارات و collocations.meaningFa با سطح CEFR", async () => {
    await warmupLocalUniversalIndex();

    const decisionHits = await suggestDictionaryWords("تصمیم گرفتن", 8);
    assert.ok(decisionHits.length >= 2);
    assert.ok(decisionHits.some((s) => s.headword === "decide"));
    assert.ok(decisionHits.some((s) => s.headword === "make a decision"));
    assert.ok(decisionHits.every((s) => s.matchKind === "persian" && Boolean(s.entryKind) && Boolean(s.cefr)));

    const combHits = await suggestDictionaryWords("شانه زدن", 8);
    assert.ok(combHits.some((s) => s.headword === "comb your hair" && s.entryKind === "collocation"));

    const rainHits = await suggestDictionaryWords("باران شدید", 8);
    assert.ok(rainHits.some((s) => s.headword === "heavy rain" && s.entryKind === "collocation"));
  });

  it("نمایش برچسب نوع مدخل (واژه/عبارت/هم‌آیند) و CEFR در UI بدون rounded-full و رعایت سقف <= ۲۰۰ خط", () => {
    const listbox = fs.readFileSync(
      path.resolve(process.cwd(), "src/components/book/dictionary/dict-suggestions-listbox.tsx"),
      "utf8",
    );
    assert.ok(listbox.includes("واژه") && listbox.includes("عبارت") && listbox.includes("هم‌آیند"));
    assert.ok(listbox.includes("s.cefr"), "DictSuggestionsListbox باید سطح CEFR را نمایش دهد");
    assert.ok(!listbox.includes("rounded-full"), "DictSuggestionsListbox نباید rounded-full داشته باشد");
    assert.ok(!/text-\[(?:8|9|10)px\]/.test(listbox), "فونت زیر 11px مجاز نیست");

    const files = [
      "src/lib/dictionary/types.ts",
      "src/lib/dictionary/persian-reverse-search.ts",
      "src/lib/dictionary/fast-suggest-index.ts",
      "src/lib/dictionary/local-aggregator-suggest.ts",
      "src/components/book/dictionary/dict-suggestions-listbox.tsx",
      "src/lib/dictionary/gen4-phase4-step2.test.ts",
    ];
    for (const rel of files) {
      const lines = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8").split("\n").length;
      assert.ok(lines <= 200, `${rel} has ${lines} lines (limit 200)`);
    }
  });
});
