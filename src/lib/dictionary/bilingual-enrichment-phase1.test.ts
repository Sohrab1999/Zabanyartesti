import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import {
  alignParagraphSentences,
  collectBookBilingualCorpus,
  normalizeExampleKey,
  splitEnglishSentences,
} from "./bilingual-corpus";
import { listLocalUniversalEntries, lookupLocalUniversalEntry } from "./local-aggregator";
import { deduplicateEntryExamples } from "./local-aggregator-enrich";
import { buildEntryMatchPattern, buildVerbLookupMaps } from "./phrase-matcher";
import type { UniversalDictEntry } from "./types";

describe("فاز ۱ — استخراج دوزبانهٔ ۱۱ کتاب، عبارات چندکلمه‌ای و حذف تکرار مثال‌ها", () => {
  it("تقسیم جملهٔ انگلیسی در برابر اختصارهایی مثل Mr.، Mrs.، Dr.، a.m. و L. A. Hill مقاوم است", () => {
    const sents = splitEnglishSentences(
      "Mr. Hill met Dr. Smith at 7 a.m. in London. Mrs. Hill smiled warmly.",
    );
    assert.deepEqual(sents, [
      "Mr. Hill met Dr. Smith at 7 a.m. in London.",
      "Mrs. Hill smiled warmly.",
    ]);

    const aligned = alignParagraphSentences(
      "I can ride a bicycle. I am good at drawing, too.",
      "می‌توانم دوچرخه‌سواری کنم؛ در نقاشی هم خوب هستم.",
    );
    assert.equal(aligned.length, 2);
    assert.equal(aligned[0]?.fa, "می‌توانم دوچرخه‌سواری کنم؛");
    assert.equal(aligned[1]?.fa, "در نقاشی هم خوب هستم.");
  });

  it("مکالمه‌های اصیل، تمرین درک مطلب و گرامر را استخراج می‌کند و مکالمه‌های ساختگی synth- را کنار می‌گذارد", () => {
    const { indexable } = collectBookBilingualCorpus([
      {
        title: "کتاب نمونه",
        readings: [
          {
            id: "r1",
            lesson: 1,
            title: "T",
            titleFa: "ع",
            source: "س",
            paragraphs: [],
            exercise: {
              instruction: "Answer.",
              instructionFa: "پاسخ دهید.",
              items: [
                {
                  en: "Where did they sit down?",
                  fa: "آن‌ها کجا نشستند؟",
                  answerEn: "They sat down in front of the fire.",
                  answerFa: "آن‌ها جلوی آتش نشستند.",
                },
              ],
            },
          },
        ],
        conversations: [
          {
            id: "conv-real-1",
            lesson: 1,
            title: "Real",
            titleFa: "واقعی",
            source: "ص۱",
            lines: [{ speaker: "A", en: "Excuse me, can you help me?", fa: "ببخشید، می‌توانید کمکم کنید؟" }],
          },
          {
            id: "synth-conv-fake-1",
            lesson: 1,
            title: "Synth",
            titleFa: "ساختگی",
            source: "ص۱",
            intro: { en: "How do you make a decision?", fa: "جملات کلیدی این درس برای تمرین است." },
            lines: [{ speaker: "A", en: "Fake mismatched line here.", fa: "ترجمه نامرتبط" }],
          },
        ],
        grammarLessons: [
          {
            id: "g1",
            lesson: 1,
            title: "G",
            titleFa: "گرامر",
            summary: "s",
            blocks: [{ kind: "examples", items: [{ en: "She took care of the garden.", fa: "او از باغچه مراقبت کرد." }] }],
          },
        ],
      },
    ]);

    assert.ok(indexable.some((r) => r.en === "Excuse me, can you help me?" && r.fa?.includes("ببخشید")));
    assert.ok(indexable.some((r) => r.en === "They sat down in front of the fire." && r.fa?.includes("جلوی آتش")));
    assert.ok(indexable.some((r) => r.en === "She took care of the garden." && r.fa?.includes("مراقبت کرد")));
    assert.ok(!indexable.some((r) => r.en.includes("Fake mismatched")));
    assert.ok(!indexable.some((r) => r.fa?.includes("جملات کلیدی این درس")));
  });

  it("تطبیق عبارات چندکلمه‌ای صرف افعال بی‌قاعده و جای‌نگهدارها را می‌شناسد", () => {
    const { baseToForms } = buildVerbLookupMaps(new Map());
    const p1 = buildEntryMatchPattern("take care of", baseToForms);
    assert.ok(p1?.regex.test("She took care of her little brother."));
    assert.equal(p1?.anchorToken, "care");

    const p2 = buildEntryMatchPattern("make a decision", baseToForms);
    assert.ok(p2?.regex.test("He finally made a decision yesterday."));

    const p3 = buildEntryMatchPattern("give up", baseToForms);
    assert.ok(p3?.regex.test("They never gave up during the test."));
  });

  it("مثال‌های تکراری بین حس‌های مختلف یک مدخل را حذف می‌کند و ترجمهٔ فارسی را حفظ می‌کند", () => {
    const entry: UniversalDictEntry = {
      headword: "appearance",
      senses: [
        { pos: "n.", meaningFa: "ظاهر", definitionEn: "", examples: [{ en: "We can describe people's appearance." }] },
        {
          pos: "n.",
          meaningFa: "سیما",
          definitionEn: "",
          examples: [{ en: "We can describe people’s appearance!", fa: "می‌توانیم ظاهر افراد را توصیف کنیم." }],
        },
      ],
      synonyms: [],
      antonyms: [],
      collocations: [],
      wordFamily: [],
      bookOccurrences: [],
    };
    deduplicateEntryExamples(entry);
    assert.equal(entry.senses[0]?.examples.length, 1);
    assert.equal(entry.senses[0]?.examples[0]?.fa, "می‌توانیم ظاهر افراد را توصیف کنیم.");
    assert.equal(entry.senses[1]?.examples.length, 0);
  });

  it("ایندکس واقعی ۱۱ کتاب: بدون تکرار مثال در هیچ مدخل، پوشش دوزبانهٔ عبارات چندکلمه‌ای و سقف ۲۰۰ خط", async () => {
    const entries = await listLocalUniversalEntries();
    for (const e of entries) {
      const seen = new Set<string>();
      for (const s of e.senses) {
        for (const ex of s.examples) {
          const k = normalizeExampleKey(ex.en);
          assert.ok(!seen.has(k), `مثال تکراری در مدخل ${e.headword}: ${ex.en}`);
          seen.add(k);
        }
      }
    }

    for (const phrase of ["in front of", "take care of", "give up", "make a decision", "sit down"]) {
      const hit = await lookupLocalUniversalEntry(phrase);
      assert.ok(hit, `مدخل ${phrase} باید یافت شود`);
      const bi = hit.senses.flatMap((s) => s.examples).filter((x) => Boolean(x.fa));
      assert.ok(bi.length >= 1, `عبارت چندکلمه‌ای ${phrase} باید حداقل یک مثال دوزبانه داشته باشد`);
      assert.ok(!bi.some((x) => x.fa?.includes("جملات کلیدی این درس")), `ترجمهٔ ساختگی در ${phrase}`);
    }

    const files = [
      "src/lib/dictionary/bilingual-corpus.ts",
      "src/lib/dictionary/phrase-matcher.ts",
      "src/lib/dictionary/local-aggregator-enrich.ts",
      "src/lib/dictionary/local-aggregator.ts",
      "src/lib/dictionary/bilingual-enrichment-phase1.test.ts",
    ];
    for (const rel of files) {
      const lines = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8").split("\n").length;
      assert.ok(lines <= 200, `${rel} has ${lines} lines (limit 200)`);
    }
  });
});
