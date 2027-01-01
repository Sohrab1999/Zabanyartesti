import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import {
  applyCuratedBilingualExamples,
  CURATED_EXAMPLE_SOURCE,
  getCuratedBilingualBank,
  lookupCuratedBilingualExample,
} from "./bilingual-example-bank";
import { listLocalUniversalEntries, lookupLocalUniversalEntry } from "./local-aggregator";
import { PERSIAN_RE } from "./local-aggregator-suggest";
import { buildEntryMatchPattern, buildVerbLookupMaps, expandIndexTokenKeys } from "./phrase-matcher";
import type { UniversalDictEntry } from "./types";

const STOP_WORDS = new Set([
  "a", "an", "the", "to", "of", "in", "on", "at", "by", "for", "with", "from", "into",
  "or", "and", "vs", "sth", "sb", "someone", "somebody", "something", "oneself", "one's",
  "someone's", "100", "him", "her", "it", "-ing",
]);

function sentenceMatchesEntry(
  key: string,
  en: string,
  baseToForms: Map<string, Set<string>>,
): boolean {
  const pat = buildEntryMatchPattern(key, baseToForms);
  if (pat && pat.regex.test(en)) return true;

  // عبارات چندگزینه‌ای ادغام‌شده (مثل have take the lead، close shut the door، either or)
  const words = key.split(/\s+/).filter(Boolean);
  if (words.length <= 1) return false;

  const normEn = en.toLowerCase().replace(/é/g, "e");
  const contentTokens = words
    .flatMap((w) => w.split("-"))
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
  if (contentTokens.length === 0) return true;

  let hits = 0;
  for (const tok of contentTokens) {
    const p = buildEntryMatchPattern(tok, baseToForms);
    if ((p && p.regex.test(normEn)) || normEn.includes(tok)) hits += 1;
  }
  const minRequired = contentTokens.length >= 2 ? Math.min(2, contentTokens.length) : 1;
  return hits >= minRequired;
}

describe("فاز ۳ · گام ۳.۳ — تکمیل پوشش مثال‌های دوزبانهٔ باقی‌مانده (۹۵٪+ پوشش بدون مثال نامرتبط)", () => {
  it("استخراج ریشهٔ افعال باقاعده با دوحرفی شدن صامت آخر در -ed (مثل hugged، rubbed، plugged)", () => {
    assert.ok(expandIndexTokenKeys("hugged").includes("hug"));
    assert.ok(expandIndexTokenKeys("rubbed").includes("rub"));
    assert.ok(expandIndexTokenKeys("plugged").includes("plug"));
    assert.ok(expandIndexTokenKeys("stopped").includes("stop"));
  });

  it("بانک مثال‌های دوزبانهٔ استاندارد فقط مدخل‌های بدون مثال دوزبانه را پر می‌کند و مثال ۱۱ کتاب را حفظ می‌کند", () => {
    const makeEntry = (headword: string, hasExample: boolean): UniversalDictEntry => ({
      headword,
      senses: [
        {
          pos: "n.",
          meaningFa: "معنی نمونه",
          definitionEn: "",
          examples: hasExample
            ? [{ en: "Original book sentence with onion.", fa: "جمله اصلی کتاب با پیاز.", sourceLabel: "کتاب درسی" }]
            : [],
        },
      ],
      synonyms: [],
      antonyms: [],
      collocations: [],
      wordFamily: [],
      bookOccurrences: [],
    });

    const entries = new Map<string, UniversalDictEntry>([
      ["onion", makeEntry("onion", true)],
      ["baker", makeEntry("baker", false)],
    ]);

    const attached = applyCuratedBilingualExamples(entries);
    assert.equal(attached, 1);
    assert.equal(entries.get("onion")?.senses[0]?.examples.length, 1);
    assert.equal(entries.get("onion")?.senses[0]?.examples[0]?.sourceLabel, "کتاب درسی");
    assert.equal(entries.get("baker")?.senses[0]?.examples.length, 1);
    assert.equal(entries.get("baker")?.senses[0]?.examples[0]?.sourceLabel, CURATED_EXAMPLE_SOURCE);
  });

  it("پوشش مثال دوزبانه در کل ایندکس ۱۱ کتاب از ۸۳.۷۸٪ به بالای ۹۵٪ می‌رسد و مدخل‌های پرکاربرد پوشش دارند", async () => {
    const entries = await listLocalUniversalEntries();
    const total = entries.length;
    const withBi = entries.filter((e) =>
      e.senses.some((s) => s.examples.some((ex) => Boolean(ex.en?.trim() && ex.fa?.trim()))),
    );
    const missing = total - withBi.length;
    const coveragePct = (withBi.length / total) * 100;

    assert.ok(total >= 4800, `تعداد مدخل‌ها کمتر از انتظار است: ${total}`);
    assert.ok(coveragePct >= 95, `پوشش دوزبانه (${coveragePct.toFixed(2)}٪) زیر هدف ۹۵٪ است`);
    assert.ok(missing <= 240, `تعداد مدخل‌های بدون مثال (${missing}) باید به‌طور محسوسی کاهش یابد`);

    for (const key of ["onion", "meaningful", "mother-in-law", "rubbish", "make a concerted effort", "awake", "hug"]) {
      const hit = await lookupLocalUniversalEntry(key);
      assert.ok(hit, `مدخل ${key} باید یافت شود`);
      const bi = hit.senses.flatMap((s) => s.examples).filter((x) => Boolean(x.en && x.fa));
      assert.ok(bi.length >= 1, `مدخل ${key} باید مثال دوزبانه داشته باشد`);
    }

    // بررسی اینکه hug و rub از پیکرهٔ واقعی کتاب تغذیه شده‌اند (به لطف صرف hugged/rubbed)
    const hugEntry = await lookupLocalUniversalEntry("hug");
    assert.ok(
      hugEntry?.senses.flatMap((s) => s.examples).some((ex) => ex.sourceLabel !== CURATED_EXAMPLE_SOURCE),
      "مدخل hug باید به کمک بهبود صرف -ed از پیکرهٔ واقعی کتاب مثال بگیرد",
    );
  });

  it("صفر مثال نامرتبط در کل بانک مثال‌های دوزبانهٔ استاندارد (کیفیت زبان انگلیسی، فارسی و تطابق واژه)", async () => {
    const entries = await listLocalUniversalEntries();
    const map = new Map(entries.map((e) => [e.headword.toLowerCase(), e]));
    const { baseToForms } = buildVerbLookupMaps(map);
    const bank = getCuratedBilingualBank();
    const keys = Object.keys(bank);
    assert.ok(keys.length >= 600, `بانک مثال دوزبانه خیلی کوچک است: ${keys.length}`);

    const mismatches: string[] = [];
    for (const [key, pair] of Object.entries(bank)) {
      const [en, fa] = pair;
      assert.ok(en.length >= 12 && en.length <= 165, `طول غیرعادی انگلیسی در ${key}: ${en}`);
      assert.ok(!PERSIAN_RE.test(en), `نشت حروف فارسی در جمله انگلیسی ${key}: ${en}`);
      assert.ok(/[.!?'"”]$/.test(en.trim()), `نشانه‌گذاری پایانی ناقص در ${key}: ${en}`);
      assert.ok(fa.length >= 8 && PERSIAN_RE.test(fa), `ترجمه فارسی نامعتبر در ${key}: ${fa}`);

      if (!sentenceMatchesEntry(key, en, baseToForms)) {
        mismatches.push(`${key} => ${en}`);
      }
    }
    assert.equal(mismatches.length, 0, `مثال نامرتبط در بانک یافت شد: ${mismatches.slice(0, 5).join(" | ")}`);
    assert.equal(lookupCuratedBilingualExample("nonexistent-xyz-word-999"), null);
  });

  it("بدون اثر بر Cold Start (جدا بودن از fast-suggest-index) و رعایت سقف ۲۰۰ خط در فایل‌های ماژول", () => {
    const fastSuggest = fs.readFileSync(
      path.resolve(process.cwd(), "src/lib/dictionary/fast-suggest-index.ts"),
      "utf8",
    );
    assert.ok(!fastSuggest.includes("bilingual-example-bank"), "fast-suggest-index نباید به بانک مثال وابسته شود");
    assert.ok(!fastSuggest.includes("dictionary-bilingual-bank"), "fast-suggest-index نباید JSON بانک مثال را بارگذاری کند");

    const checkedFiles = [
      "src/lib/dictionary/bilingual-example-bank.ts",
      "src/lib/dictionary/phrase-matcher.ts",
      "src/lib/dictionary/local-aggregator-enrich.ts",
      "src/lib/dictionary/gen4-phase3-step3.test.ts",
    ];
    for (const rel of checkedFiles) {
      const lines = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8").split("\n").length;
      assert.ok(lines <= 200, `${rel} has ${lines} lines (limit 200)`);
    }
  });
});
