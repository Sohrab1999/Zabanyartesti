import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");

describe("نسل ۴ · فاز ۱ · گام ۱.۲ — نمایش برچسب‌های C/U، لحن، الگوی گرامری و اشتباه رایج در UI", () => {
  it("۱. کامپوننت مشترک pedagogical-badges تمام برچسب‌ها و حالت روشن/تاریک را با Anti-Pill و فونت >= 11px پیاده‌سازی می‌کند", () => {
    const src = read("src/components/book/dictionary/pedagogical-badges.tsx");
    assert.match(src, /export function CountabilityBadge/);
    assert.match(src, /export function RegisterBadge/);
    assert.match(src, /export function GrammarPatternChip/);
    assert.match(src, /export function PedagogicalTipsBox/);
    assert.match(src, /export function LookupPedagogicalStrip/);
    assert.match(src, /اشتباه رایج:/);
    assert.match(src, /ساختار:/);
    assert.match(src, /dark:text-sky-200/, "must support dark mode for uncountable badge");
    assert.match(src, /dark:text-amber-200/, "must support dark mode for common-mistake alert");
    assert.ok(!src.includes("rounded-full"), "Anti-Pill discipline: zero rounded-full");
    assert.ok(!/text-\[(?:[0-9]|10)(?:\.\d+)?px\]/.test(src), "font size must stay >= 11px");
  });

  it("۲. DictSenseList و LookupMeaningTab هر دو از pedagogical-badges استفاده می‌کنند", () => {
    const senseList = read("src/components/book/dictionary/dict-sense-list.tsx");
    assert.match(senseList, /CountabilityBadge/);
    assert.match(senseList, /RegisterBadge/);
    assert.match(senseList, /GrammarPatternChip/);
    assert.match(senseList, /PedagogicalTipsBox/);
    assert.ok(!senseList.includes("rounded-full"));

    const lookupTab = read("src/components/book/lookup/lookup-meaning-tab.tsx");
    assert.match(lookupTab, /LookupPedagogicalStrip/);
    assert.ok(!lookupTab.includes("rounded-full"));
  });

  it("۳. تمام فایل‌های گام ۱.۲ زیر سقف <= ۲۰۰ خط هستند", () => {
    const files = [
      "src/components/book/dictionary/pedagogical-badges.tsx",
      "src/components/book/dictionary/dict-sense-list.tsx",
      "src/components/book/lookup/lookup-meaning-tab.tsx",
      "src/lib/dictionary/gen4-phase1-step2.test.ts",
    ];
    for (const rel of files) {
      const lines = read(rel).split("\n").length;
      assert.ok(lines <= 200, `${rel} exceeded 200 lines (${lines})`);
    }
  });
});
