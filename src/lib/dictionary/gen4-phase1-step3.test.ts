import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { CONFUSABLE_GROUPS, getConfusableGroup, getConfusableGroupCount } from "./confusables-lexicon";

const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");

describe("نسل ۴ · فاز ۱ · گام ۱.۳ — کارت مقایسهٔ واژگان گمراه‌کننده (Compare / Confusables)", () => {
  it("۱. بانک آفلاین حداقل ۳۰ گروه کلیدی گمراه‌کننده با مثال متضاد دوزبانه دارد", () => {
    const count = getConfusableGroupCount();
    assert.ok(count >= 30, `expected >= 30 confusable groups, got ${count}`);

    const ids = new Set<string>();
    for (const group of CONFUSABLE_GROUPS) {
      assert.ok(!ids.has(group.id), `duplicate group id: ${group.id}`);
      ids.add(group.id);
      assert.ok(group.titleFa.length >= 6, `missing titleFa for ${group.id}`);
      assert.ok(group.items.length >= 2, `group ${group.id} must have >= 2 items`);
      for (const item of group.items) {
        assert.ok(item.word && item.glossFa && item.tipFa, `incomplete item in ${group.id}`);
        assert.ok(item.exampleEn.length >= 10 && item.exampleFa.length >= 6, `incomplete bilingual example for ${item.word}`);
      }
    }
  });

  it("۲. بازیابی دوطرفه کار می‌کند (جست‌وجوی هر عضو گروه، اعضای مقابل همان گروه را برمی‌گرداند)", () => {
    for (const group of CONFUSABLE_GROUPS) {
      for (const item of group.items) {
        const hit = getConfusableGroup(item.word);
        assert.ok(hit, `expected group for ${item.word}`);
        assert.ok(
          hit.items.some((i) => i.word.toLowerCase() === item.word.toLowerCase()),
          `group for ${item.word} must include ${item.word}`,
        );
        assert.ok(hit.items.length >= 2, `group for ${item.word} must include at least one peer`);
      }
    }

    // بررسی صریح چند گروه کلیدی فارسی‌زبانان (و حساس نبودن به حروف بزرگ/فاصله)
    const sayGroup = getConfusableGroup("  SAY ");
    assert.equal(sayGroup?.id, "say-tell-speak-talk");
    assert.equal(getConfusableGroup("tell")?.id, "say-tell-speak-talk");
    assert.equal(getConfusableGroup("borrow")?.id, getConfusableGroup("lend")?.id);
    assert.equal(getConfusableGroup("make")?.id, getConfusableGroup("do")?.id);
    assert.equal(getConfusableGroup("fun")?.id, getConfusableGroup("funny")?.id);
    assert.equal(getConfusableGroup("arrive")?.id, getConfusableGroup("reach")?.id);
    assert.equal(getConfusableGroup("listen")?.id, getConfusableGroup("hear")?.id);
    assert.equal(getConfusableGroup("remember")?.id, getConfusableGroup("remind")?.id);
    assert.equal(getConfusableGroup("nonexistentwordxyz"), null);
  });

  it("۳. کامپوننت WordConfusablesCard در UniversalEntryCard متصل است و استانداردهای UI و سقف خطوط را رعایت می‌کند", () => {
    const card = read("src/components/book/dictionary/word-confusables-card.tsx");
    assert.match(card, /getConfusableGroup/);
    assert.match(card, /onSelectWord\(item\.word\)/);
    assert.match(card, /مقایسهٔ واژگان گمراه‌کننده/);
    assert.ok(!card.includes("rounded-full"), "Anti-Pill violation: rounded-full found");
    assert.ok(!/text-\[(?:[0-9]|10)(?:\.\d+)?px\]/.test(card), "font size must be >= 11px");

    const entryCard = read("src/components/book/dictionary/universal-entry-card.tsx");
    assert.match(entryCard, /WordConfusablesCard/);

    const ceilings: Record<string, number> = {
      "src/lib/dictionary/confusables-lexicon.ts": 200,
      "src/components/book/dictionary/word-confusables-card.tsx": 200,
      "src/components/book/dictionary/universal-entry-card.tsx": 180,
      "src/lib/dictionary/gen4-phase1-step3.test.ts": 200,
    };
    for (const [rel, max] of Object.entries(ceilings)) {
      const lines = read(rel).split("\n").length;
      assert.ok(lines <= max, `${rel} exceeded ${max} lines (${lines})`);
    }
  });
});
