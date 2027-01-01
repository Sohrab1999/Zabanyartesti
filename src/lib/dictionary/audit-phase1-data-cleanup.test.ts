import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { BOOKS, loadBookData, resetBookEnrichedCache } from "@/data/books/registry";
import { ensureWordAtlasIndex } from "@/lib/word-atlas/resolver";
import { resolveBestPhonetic } from "@/lib/word-clean";
import { findContextualExample, synthesizeEnglishIpa } from "@/lib/vocab-enricher";
import { resolveBookDictionaryEntries } from "./book-dict-fallback";
import { listLocalUniversalEntries, lookupLocalUniversalEntry, resetLocalUniversalIndexCache } from "./local-aggregator";
import { PERSIAN_RE } from "./local-aggregator-suggest";
import { buildEntryMatchPattern } from "./phrase-matcher";

const IPA_SYMBOL_RE = /[əɪʊɔɑæʌɜθðʃʒŋˈˌːɒɛ]/;
const FAKE_IPA_PATTERN_RE = /gh|ough|ph|ck|qu|kk|[cqxy]/;
const VALID_ASCII_IPA_RE = /^[pbtdkgfvszhmnlrwjei]+$/;

function isFakePseudoIpa(phonetic: string | undefined, headword: string): boolean {
  const raw = (phonetic || "").trim();
  if (!raw) return false;
  const inner = raw.replace(/^[/[\s]+|[/\]\s]+$/g, "").trim().toLowerCase();
  if (!inner) return false;
  if (PERSIAN_RE.test(inner)) return true;
  if (IPA_SYMBOL_RE.test(raw)) return false;
  if (inner.includes(" ") || FAKE_IPA_PATTERN_RE.test(inner)) return true;
  if (VALID_ASCII_IPA_RE.test(inner) && inner.length <= 5) return false;
  return inner === headword.toLowerCase().trim() || inner.length > 5;
}

describe("فاز ۱ ممیزی دیکشنری — پاک‌سازی ریشه‌ای نشت فارسی، تطبیق اشتباه مثال و آوانگار جعلی", () => {
  it("۱-۱: صفر بودن نشت متن فارسی در فیلد definitionEn در تمام ۴٬۸۷۷ مدخل جامع", async () => {
    await ensureWordAtlasIndex();
    resetBookEnrichedCache();
    resetLocalUniversalIndexCache();

    const entries = await listLocalUniversalEntries();
    assert.ok(entries.length >= 4500, `انتظار حداقل ۴۵۰۰ مدخل، دریافت: ${entries.length}`);

    const leaked: string[] = [];
    for (const e of entries) {
      for (const s of e.senses) {
        if (s.definitionEn && PERSIAN_RE.test(s.definitionEn)) {
          leaked.push(`${e.headword}: "${s.definitionEn}"`);
        }
      }
    }
    assert.equal(leaked.length, 0, `نشت فارسی در definitionEn یافت شد: ${leaked.slice(0, 5).join(" | ")}`);

    const comb = await lookupLocalUniversalEntry("comb");
    assert.ok(comb);
    assert.ok(
      comb.senses.every((s) => !PERSIAN_RE.test(s.definitionEn)),
      "مدخل comb نباید هیچ متن فارسی در definitionEn داشته باشد",
    );
  });

  it("۱-۲: صفر بودن تطبیق زیررشته‌ای اشتباه (comb→combination، too→toothache، pen→opened، old→sold)", async () => {
    const combPat = buildEntryMatchPattern("comb")!;
    assert.equal(combPat.regex.test("Culture is, therefore, a combination of thoughts."), false);
    assert.equal(combPat.regex.test("She combed her hair carefully."), true);

    const tooPat = buildEntryMatchPattern("too")!;
    assert.equal(tooPat.regex.test("Reza has a toothache."), false);
    assert.equal(tooPat.regex.test("It is too cold today."), true);

    const underPat = buildEntryMatchPattern("under")!;
    assert.equal(underPat.regex.test("I understand the language."), false);
    assert.equal(underPat.regex.test("The cat is under the table."), true);

    const penPat = buildEntryMatchPattern("pen")!;
    assert.equal(penPat.regex.test("He opened the door."), false);
    assert.equal(penPat.regex.test("Give me a blue pen."), true);

    // صرف معتبر انگلیسی (silent-e، consonant-y، فعل بی‌قاعده) همچنان تطبیق می‌خورد
    assert.equal(buildEntryMatchPattern("try")!.regex.test("I tried to remember her name."), true);
    assert.equal(buildEntryMatchPattern("lose")!.regex.test("He is always losing his keys."), true);
    assert.equal(buildEntryMatchPattern("come")!.regex.test("Are you coming with me?"), true);

    const comb = await lookupLocalUniversalEntry("comb");
    assert.ok(comb);
    const combExamples = comb.senses.flatMap((s) => s.examples.map((ex) => ex.en));
    assert.ok(
      !combExamples.some((en) => en.toLowerCase().includes("combination")),
      "مثال combination نباید در مدخل comb حضور داشته باشد",
    );

    const badSubstrExample = findContextualExample(
      "comb",
      3,
      [
        {
          id: "r1",
          lesson: 3,
          title: "Culture",
          titleFa: "فرهنگ",
          source: "کتاب درسی",
          paragraphs: [{ en: "Culture is, therefore, a combination of thoughts and beliefs.", fa: "..." }],
        },
      ],
      new Map(),
    );
    assert.equal(badSubstrExample, "");

    const { entries: fallbackEntries } = resolveBookDictionaryEntries(
      [],
      [{ word: "pen", meaning: "خودکار", lesson: 1 }],
      [
        {
          id: "s1",
          lesson: 1,
          title: "Story 1",
          titleFa: "داستان ۱",
          source: "داستان",
          paragraphs: [{ en: "Bill said yes and he opened the door quickly.", fa: "..." }],
        },
      ],
    );
    assert.equal(fallbackEntries[0]?.examples.length, 0, "opened نباید به عنوان مثال pen استخراج شود");
  });

  it("۱-۳ و ۱-۴: صفر بودن آوانگار جعلی و هم‌ترازی WordAtlas در هر ۱۱ کتاب و دیکشنری جامع", async () => {
    assert.equal(synthesizeEnglishIpa("cut it in half"), "");
    assert.equal(synthesizeEnglishIpa("xyzqwertypseudo"), "");
    assert.equal(resolveBestPhonetic("cut it in half", "/kut it in half/"), "");
    assert.equal(resolveBestPhonetic("enough", "/enaugh/", "/ɪˈnʌf/"), "/ɪˈnʌf/");

    const hillElem = await loadBookData("hill-elem");
    assert.ok(hillElem);
    const enoughEntry = hillElem.dictionary.find((d) => d.word.toLowerCase() === "enough");
    assert.ok(enoughEntry, "مدخل enough باید در hill-elem وجود داشته باشد");
    assert.equal(enoughEntry.phonetic, "/ɪˈnʌf/", "enough در BookDictGrid باید تلفظ صحیح WordAtlas را نمایش دهد");

    const cutEntry = hillElem.dictionary.find((d) => d.word.toLowerCase() === "cut it in half");
    assert.ok(cutEntry, "مدخل cut it in half باید در hill-elem وجود داشته باشد");
    assert.equal(cutEntry.phonetic, "", "عبارت چندکلمه‌ای نباید آوانگار جعلی /kut it in half/ داشته باشد");

    const fakeBookEntries: string[] = [];
    for (const meta of BOOKS) {
      const book = await loadBookData(meta.id);
      assert.ok(book);
      for (const d of book.dictionary) {
        if (isFakePseudoIpa(d.phonetic, d.word)) {
          fakeBookEntries.push(`${meta.id}:${d.word}=>${d.phonetic}`);
        }
      }
    }
    assert.equal(
      fakeBookEntries.length,
      0,
      `آوانگار جعلی در کتاب‌ها یافت شد: ${fakeBookEntries.slice(0, 8).join(", ")}`,
    );

    const universal = await listLocalUniversalEntries();
    const fakeUniversal: string[] = [];
    for (const e of universal) {
      if (isFakePseudoIpa(e.phoneticUk, e.headword) || isFakePseudoIpa(e.phoneticUs, e.headword)) {
        fakeUniversal.push(`${e.headword}=>${e.phoneticUk || e.phoneticUs}`);
      }
    }
    assert.equal(
      fakeUniversal.length,
      0,
      `آوانگار جعلی در دیکشنری جامع یافت شد: ${fakeUniversal.slice(0, 8).join(", ")}`,
    );
  });

  it("۱-۵: رعایت سقف سخت <= ۲۰۰ خط در تمام فایل‌های ویرایش‌شدهٔ فاز ۱", () => {
    const files = [
      "src/lib/dictionary/local-aggregator.ts",
      "src/lib/dictionary/book-dict-fallback.ts",
      "src/lib/dictionary/phrase-matcher.ts",
      "src/lib/dictionary/ai-lookup-fallback.ts",
      "src/lib/vocab-enricher.ts",
      "src/lib/word-clean.ts",
      "src/data/books/registry.ts",
      "src/lib/dictionary/audit-phase1-data-cleanup.test.ts",
    ];
    for (const rel of files) {
      const lines = readFileSync(rel, "utf8").split("\n").length;
      assert.ok(lines <= 200, `${rel} دارای ${lines} خط است (سقف مجاز ۲۰۰ خط)`);
    }
  });
});
