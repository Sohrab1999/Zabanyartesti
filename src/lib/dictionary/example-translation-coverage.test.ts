import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { BOOKS, loadBookData } from "@/data/books/registry";
import type { BookId } from "@/data/books/types";
import {
  EXAMPLE_VAULT_SHARDS,
  getExampleVaultSize,
  resolveExampleTranslationFa,
} from "@/data/dictionary-examples";
import { collectBookBilingualCorpus, normalizeExampleKey } from "./bilingual-corpus";
import { listLocalUniversalEntries } from "./local-aggregator";
import { PERSIAN_RE } from "./local-aggregator-suggest";

describe("نگهبان پوشش ۱۰۰٪ ترجمهٔ فارسی مثال‌های دیکشنری (۱۱ کتاب)", () => {
  it("همهٔ شاردهای خزانهٔ آفلاین فارسی معیار دارند و زیر سقف ۲۰۰ خط هستند", () => {
    assert.equal(EXAMPLE_VAULT_SHARDS.length, 7);
    assert.ok(getExampleVaultSize() >= 1080);

    for (const shard of EXAMPLE_VAULT_SHARDS) {
      for (const [key, fa] of Object.entries(shard)) {
        assert.ok(key.trim().length >= 3, `کلید نامعتبر در خزانه: ${key}`);
        assert.ok(fa.trim().length >= 3, `ترجمهٔ خالی برای: ${key}`);
        assert.ok(PERSIAN_RE.test(fa), `ترجمهٔ بدون حروف فارسی برای: ${key} -> ${fa}`);
      }
    }

    const dir = path.resolve(process.cwd(), "src/data/dictionary-examples");
    for (const file of fs.readdirSync(dir)) {
      const lines = fs.readFileSync(path.join(dir, file), "utf8").split("\n").length;
      assert.ok(lines <= 200, `src/data/dictionary-examples/${file} has ${lines} lines (limit 200)`);
    }
  });

  it("۱۰۰٪ مثال‌های دیکشنری جامع در همهٔ ۴٬۸۷۷ مدخل و ۱۱ کتاب ترجمهٔ فارسی دارند", async () => {
    const entries = await listLocalUniversalEntries();
    let total = 0;
    const missing: string[] = [];

    for (const entry of entries) {
      for (const sense of entry.senses) {
        for (const ex of sense.examples) {
          total++;
          if (!ex.fa || !PERSIAN_RE.test(ex.fa)) {
            missing.push(`${entry.headword}: ${ex.en}`);
          }
        }
      }
    }

    assert.ok(total >= 6000, `تعداد کل مثال‌ها غیرمنتظره است: ${total}`);
    assert.equal(missing.length, 0, `مثال بدون ترجمهٔ فارسی یافت شد: ${missing.slice(0, 5).join(" | ")}`);
  });

  it("۱۰۰٪ مثال‌های خام دیکشنری و واژگان هر ۱۱ کتاب توسط پیکره یا خزانهٔ آفلاین پوشش داده می‌شوند", async () => {
    const loaded = await Promise.all(BOOKS.map(async (meta) => ({ meta, data: await loadBookData(meta.id as BookId) })));
    const sources = loaded
      .filter((x) => x.data)
      .map((x) => ({
        title: x.meta.title,
        readings: x.data!.readings,
        conversations: x.data!.conversations,
        grammarLessons: x.data!.grammar?.lessons ?? [],
      }));
    const { exactFaByNorm } = collectBookBilingualCorpus(sources);
    const entries = await listLocalUniversalEntries();
    for (const e of entries) {
      for (const s of e.senses) {
        for (const ex of s.examples) {
          if (ex.fa) exactFaByNorm.set(normalizeExampleKey(ex.en), { fa: ex.fa, sourceLabel: ex.sourceLabel ?? "" });
        }
      }
    }

    const missing: string[] = [];
    for (const { meta, data } of loaded) {
      if (!data) continue;
      for (const d of data.dictionary) {
        for (const ex of d.examples ?? []) {
          const key = normalizeExampleKey(ex);
          if (!key) continue;
          if (!exactFaByNorm.has(key) && !resolveExampleTranslationFa(ex)) missing.push(`${meta.id}: ${ex}`);
        }
      }
      for (const v of data.vocab.all) {
        if (!v.example) continue;
        const key = normalizeExampleKey(v.example);
        if (!key) continue;
        if (!exactFaByNorm.has(key) && !resolveExampleTranslationFa(v.example)) missing.push(`${meta.id}: ${v.example}`);
      }
    }

    assert.equal(missing.length, 0, `مثال خام بدون ترجمه یافت شد: ${missing.slice(0, 5).join(" | ")}`);
  });
});
