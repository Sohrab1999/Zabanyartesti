import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { resolveChapterTab } from "../components/book/chapter-view";

function readRel(relPath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relPath), "utf8");
}

test("Phase 3: resolveChapterTab blocks reading tab when chapter has no readings", () => {
  assert.equal(resolveChapterTab("reading", { hasConversations: true, hasGrammar: true, hasReadings: false }), "intro");
  assert.equal(resolveChapterTab("reading", { hasConversations: false, hasGrammar: false, hasReadings: true }), "reading");
  assert.equal(resolveChapterTab("vocab", { hasConversations: false, hasGrammar: false, hasReadings: false }), "vocab");
});

test("Phase 3: ChapterView uses single-pass capabilities, single-row mobile tabs, Compass icon, and v30 contracts", () => {
  const viewSrc = readRel("src/components/book/chapter-view.tsx");

  assert.match(viewSrc, /resolveChapterCapabilities\(/);
  assert.equal(viewSrc.includes("resolveBookConversations"), false);
  assert.equal(viewSrc.includes("filterGrammarLessons"), false);
  assert.match(viewSrc, /scopedKey !== scopeKey/);
  assert.match(viewSrc, /resolveChapterTab\(/);

  // Single-row scrollable mobile tabs + conditional reading tab + Compass icon
  assert.match(viewSrc, /flex-nowrap/);
  assert.match(viewSrc, /overflow-x-auto/);
  assert.match(viewSrc, /snap-x/);
  assert.match(viewSrc, /\{hasReadings && \(/);
  assert.match(viewSrc, /<Compass\b/);
  assert.equal(viewSrc.includes("flex-wrap"), false);
});

test("Phase 3: ChapterIntro provides guided CTA, native button steps, and no nested SpeakButton inside role=button", () => {
  const introSrc = readRel("src/components/book/chapter/chapter-section-cards.tsx");
  const heroSrc = readRel("src/components/book/chapter/chapter-hero.tsx");
  const footerSrc = readRel("src/components/book/chapter/chapter-step-footer.tsx");

  // Guided CTA & WCAG compliance in ChapterIntro + ChapterSampleWords
  const sampleSrc = readRel("src/components/book/chapter/chapter-sample-words.tsx");
  assert.match(introSrc, /شروع گام اول/);
  assert.match(introSrc, /ادامهٔ گام بعدی/);
  assert.equal(introSrc.includes('role="button"'), false);
  assert.equal(sampleSrc.includes('role="button"'), false);
  assert.equal(sampleSrc.includes("stopPropagation"), false);
  assert.equal(introSrc.includes("resolveBookConversations"), false);
  assert.equal(introSrc.includes("filterGrammarLessons"), false);

  // Hero visual progress bar & Footer step counter
  assert.match(heroSrc, /پیشرفت گام‌های این فصل/);
  assert.match(footerSrc, /گام \{faNum\(stepNumber\)\} از \{faNum\(totalSteps\)\}/);
});

test("Phase 3: enforces DS_CLEAN_ZERO and strict line ceilings across all Chapter Studio files", () => {
  const files: [string, number][] = [
    ["src/components/book/chapter/chapter-hero.tsx", 110],
    ["src/components/book/chapter-view.tsx", 145],
    ["src/components/book/chapter/chapter-section-cards.tsx", 140],
    ["src/components/book/chapter/chapter-sample-words.tsx", 80],
    ["src/components/book/chapter/chapter-step-footer.tsx", 85],
  ];

  for (const [rel, maxLines] of files) {
    const src = readRel(rel);
    const lines = src.split("\n").length;
    assert.ok(lines <= maxLines, `${rel} exceeded ${maxLines} lines (${lines})`);
    assert.equal(src.includes("Sparkles"), false, `${rel} must not use Sparkles`);
    assert.equal(src.includes("<Badge"), false, `${rel} must not use <Badge`);
    assert.equal(src.includes("rounded-full"), false, `${rel} must not use rounded-full`);
    assert.equal(src.includes("text-[10px]"), false, `${rel} must not use text-[10px]`);
    assert.equal(src.includes("font-black"), false, `${rel} must not use font-black`);
  }
});
