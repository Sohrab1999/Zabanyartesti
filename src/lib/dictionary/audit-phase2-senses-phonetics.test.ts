import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { resetBookEnrichedCache } from "@/data/books/registry";
import { ensureWordAtlasIndex } from "@/lib/word-atlas/resolver";
import { listLocalUniversalEntries, lookupLocalUniversalEntry, resetLocalUniversalIndexCache } from "./local-aggregator";
import { deriveUsPhoneticFromUk, isNearDuplicateSentence } from "./sense-consolidator";

const UK_ONLY_IPA_RE = /əʊ|ɒ|ɪə|eə|ʊə|ɜː(?!r)/;

describe("فاز ۲ ممیزی دیکشنری — یکپارچه‌سازی معانی، تطبیق مثال با نقش و تفکیک UK/US", () => {
  it("۲-۱: تبدیل قاعده‌مند آوانگار UK به US و صفر بودن نماد صرفاً بریتیش در US در کل بانک", async () => {
    assert.equal(deriveUsPhoneticFromUk("/kəʊm/"), "/koʊm/");
    assert.equal(deriveUsPhoneticFromUk("/klɒk/"), "/klɑːk/");
    assert.equal(deriveUsPhoneticFromUk("/tʃeə/"), "/tʃer/");
    assert.equal(deriveUsPhoneticFromUk("/ˌendʒɪˈnɪə/"), "/ˌendʒɪˈnɪr/");
    assert.equal(deriveUsPhoneticFromUk("/ˈfɒləʊ/"), "/ˈfɑːloʊ/");
    assert.equal(deriveUsPhoneticFromUk("/ˈbɜːθdeɪ/"), "/ˈbɜːrθdeɪ/");

    await ensureWordAtlasIndex();
    resetBookEnrichedCache();
    resetLocalUniversalIndexCache();

    const entries = await listLocalUniversalEntries();
    const leakedUs: string[] = [];
    for (const e of entries) {
      const uk = (e.phoneticUk || "").trim();
      const us = (e.phoneticUs || "").trim();
      if (uk && us && uk === us && UK_ONLY_IPA_RE.test(uk)) {
        leakedUs.push(`${e.headword}:${uk}`);
      }
    }
    assert.equal(leakedUs.length, 0, `نماد صرفاً بریتیش در US باقی مانده: ${leakedUs.slice(0, 8).join(", ")}`);
  });

  it("۲-۲ و ۲-۳: مدخل comb به ۲ حس تمیز (اسم و فعل) با مثال هم‌نقش و بدون شبه‌تکرار ادغام می‌شود", async () => {
    const comb = await lookupLocalUniversalEntry("comb");
    assert.ok(comb);
    assert.equal(comb.phoneticUk, "/kəʊm/");
    assert.equal(comb.phoneticUs, "/koʊm/");
    assert.equal(comb.senses.length, 2, `comb باید ۲ حس تمیز داشته باشد، دریافت: ${comb.senses.length}`);

    const nounSense = comb.senses.find((s) => s.pos === "n.");
    const verbSense = comb.senses.find((s) => s.pos === "v.");
    assert.ok(nounSense, "حس اسمی comb باید وجود داشته باشد");
    assert.ok(verbSense, "حس فعلی comb باید وجود داشته باشد");
    assert.ok(nounSense.examples.some((ex) => ex.en.includes("her comb")));
    assert.ok(verbSense.examples.some((ex) => ex.en.includes("comb his hair")));
    assert.equal(
      nounSense.examples.length + verbSense.examples.length,
      2,
      "مثال‌های شبه‌تکراری از یک داستان نباید هر دو در comb باقی بمانند",
    );

    assert.equal(
      isNearDuplicateSentence(
        "Because her comb was exactly the same colour as the walls.",
        "She discovered that her comb was exactly the same colour as these walls, so she always took it.",
      ),
      true,
    );
    assert.equal(
      isNearDuplicateSentence(
        "Because her comb was exactly the same colour as the walls.",
        "If he would only trim his beard and comb his hair, he would look great.",
      ),
      false,
    );
  });

  it("۲-۴: کاهش چشمگیر خردشدگی معانی (call، birthday، around) و نقش‌های خام word/vocab", async () => {
    const [callEntry, birthdayEntry, aroundEntry] = await Promise.all([
      lookupLocalUniversalEntry("call"),
      lookupLocalUniversalEntry("birthday"),
      lookupLocalUniversalEntry("around"),
    ]);
    assert.ok(callEntry && callEntry.senses.length <= 2, `call باید <=۲ حس داشته باشد، دریافت: ${callEntry?.senses.length}`);
    assert.ok(birthdayEntry && birthdayEntry.senses.length === 1);
    assert.ok(aroundEntry && aroundEntry.senses.length === 1);

    const entries = await listLocalUniversalEntries();
    const fragmented3 = entries.filter((e) => e.senses.length >= 3).length;
    const genericPos = entries.flatMap((e) => e.senses).filter((s) => !s.pos || s.pos === "word" || s.pos === "vocab").length;
    assert.ok(fragmented3 <= 20, `تعداد مدخل‌های با ۳+ حس باید <=۲۰ باشد، دریافت: ${fragmented3}`);
    assert.ok(genericPos <= 220, `تعداد نقش‌های خام باید <=۲۲۰ باشد، دریافت: ${genericPos}`);
  });

  it("۲-۵: رعایت سقف سخت <= ۲۰۰ خط در تمام فایل‌های ویرایش‌شدهٔ فاز ۲", () => {
    const files = [
      "src/lib/dictionary/sense-consolidator.ts",
      "src/lib/dictionary/local-aggregator-enrich.ts",
      "src/lib/dictionary/local-aggregator-suggest.ts",
      "src/app/api/dictionary-lookup/route.ts",
      "src/lib/dictionary/audit-phase2-senses-phonetics.test.ts",
    ];
    for (const rel of files) {
      const lines = readFileSync(rel, "utf8").split("\n").length;
      assert.ok(lines <= 200, `${rel} دارای ${lines} خط است (سقف مجاز ۲۰۰ خط)`);
    }
  });
});
