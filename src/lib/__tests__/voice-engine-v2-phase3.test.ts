import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  buildDialectPhoneticItems,
  DEFAULT_SLOW_SPEED_LABEL,
  formatSpeakButtonMeta,
} from "../../components/book/audio/dialect-phonetic-helpers";

const ROOT = process.cwd();
const readSrc = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const lineCount = (rel: string) => readSrc(rel).split("\n").length;

test("فاز ۳: buildDialectPhoneticItems هر دو دکمهٔ مستقل UK و US را حتی با آوانگار یکسان می‌سازد", () => {
  assert.deepEqual(buildDialectPhoneticItems(undefined, undefined), []);
  assert.deepEqual(buildDialectPhoneticItems("   ", ""), []);

  const sameIpa = buildDialectPhoneticItems("/əˈbaʊt/", "/əˈbaʊt/");
  assert.equal(sameIpa.length, 2);
  assert.equal(sameIpa[0]?.accent, "uk");
  assert.equal(sameIpa[0]?.ipa, "/əˈbaʊt/");
  assert.equal(sameIpa[1]?.accent, "us");
  assert.equal(sameIpa[1]?.ipa, "/əˈbaʊt/");

  const diffIpa = buildDialectPhoneticItems("/ˈʃedjuːl/", "/ˈskedʒuːl/");
  assert.equal(diffIpa[0]?.code, "UK");
  assert.equal(diffIpa[0]?.ipa, "/ˈʃedjuːl/");
  assert.equal(diffIpa[1]?.code, "US");
  assert.equal(diffIpa[1]?.ipa, "/ˈskedʒuːl/");

  const ukOnly = buildDialectPhoneticItems("/ˈwɔːtə(r)/", undefined);
  assert.equal(ukOnly.length, 2);
  assert.equal(ukOnly[0]?.ipa, "/ˈwɔːtə(r)/");
  assert.equal(ukOnly[1]?.accent, "us");
  assert.equal(ukOnly[1]?.ipa, undefined);
});

test("فاز ۳: formatSpeakButtonMeta برچسب‌های دسترس‌پذیر، لهجهٔ صریح و برچسب آهسته ۰.۷× را تولید می‌کند", () => {
  const base = formatSpeakButtonMeta("schedule", "۰٫۹×");
  assert.equal(base.slowText, DEFAULT_SLOW_SPEED_LABEL);
  assert.equal(base.slowText, "۰.۷×");
  assert.match(base.mainAriaLabel, /schedule/);
  assert.match(base.slowAriaLabel, /۰\.۷×/);
  assert.equal(base.mainTitle, "روخوانی (۰٫۹×)");
  assert.equal(base.slowTitle, "پخش آهسته (۰.۷×)");

  const ukPlaying = formatSpeakButtonMeta("about", "۱×", {
    accent: "uk",
    slowLabel: "۰.۷۵×",
    playing: true,
    slowPlaying: true,
  });
  assert.match(ukPlaying.mainAriaLabel, /بریتیش/);
  assert.equal(ukPlaying.mainTitle, "توقف پخش");
  assert.equal(ukPlaying.slowTitle, "توقف پخش آهسته");
  assert.equal(ukPlaying.slowText, "۰.۷۵×");
});

test("فاز ۳: انطباق DS_CLEAN_ZERO، هدف لمسی 40px، حذف Snail، اتصال دیکشنری/فصل و سقف حجم فایل‌ها", () => {
  const speakSrc = readSrc("src/components/book/speak-button.tsx");
  assert.equal(speakSrc.includes("rounded-full"), false, "SpeakButton must replace rounded-full with rounded-lg");
  assert.equal(speakSrc.includes("Snail"), false, "SpeakButton must replace textless Snail icon with 0.7x label");
  assert.ok(speakSrc.includes("rounded-lg"), "SpeakButton must use rounded-lg");
  assert.ok(speakSrc.includes("h-10 w-10 sm:h-9 sm:w-9"), "SpeakButton sm must have 40px mobile touch target");
  assert.ok(speakSrc.includes("aria-pressed"), "SpeakButton must expose aria-pressed");
  assert.ok(speakSrc.includes("aria-busy"), "SpeakButton must expose aria-busy");
  assert.ok(speakSrc.includes("accent?: VoiceAccent"), "SpeakButton must accept optional accent prop");
  assert.ok(speakSrc.includes("slowLabel?: string"), "SpeakButton must accept optional slowLabel prop");
  assert.ok(speakSrc.includes("tabular-nums"), "Slow speed button must use tabular-nums");

  const sampleSrc = readSrc("src/components/book/chapter/chapter-sample-words.tsx");
  assert.equal(sampleSrc.includes("h-7 w-7"), false, "ChapterSampleWords must not cramp SpeakButton to h-7 w-7");

  const dialectSrc = readSrc("src/components/book/audio/dialect-phonetic-buttons.tsx");
  assert.equal(dialectSrc.includes("rounded-full"), false, "DialectPhoneticButtons must obey DS_CLEAN_ZERO");
  assert.ok(dialectSrc.includes("min-h-10") && dialectSrc.includes("sm:min-h-9"), "Dialect buttons must have >=36px/40px height");
  assert.ok(dialectSrc.includes("rounded-lg"), "Dialect buttons must use rounded-lg");
  assert.ok(dialectSrc.includes("aria-pressed") && dialectSrc.includes("aria-busy"));

  const cardSrc = readSrc("src/components/book/dictionary/universal-entry-card.tsx");
  assert.ok(cardSrc.includes("<DialectPhoneticButtons"), "UniversalEntryCard must mount DialectPhoneticButtons");

  const inspectorSrc = readSrc("src/components/book/vocab/word-inspector-body.tsx");
  assert.ok(inspectorSrc.includes("<DialectPhoneticButtons"), "WordInspectorBody must mount DialectPhoneticButtons");

  const ceilings: Array<[string, number]> = [
    ["src/components/book/audio/dialect-phonetic-helpers.ts", 80],
    ["src/components/book/audio/dialect-phonetic-buttons.tsx", 90],
    ["src/components/book/speak-button.tsx", 150],
    ["src/components/book/chapter/chapter-sample-words.tsx", 80],
    ["src/components/book/dictionary/universal-entry-card.tsx", 180],
    ["src/components/book/vocab/word-inspector-body.tsx", 160],
    ["src/lib/__tests__/voice-engine-v2-phase3.test.ts", 150],
  ];
  for (const [rel, max] of ceilings) {
    const n = lineCount(rel);
    assert.ok(n <= max, `${rel} has ${n} lines (limit ${max})`);
    if (rel.endsWith(".tsx")) {
      const code = readSrc(rel);
      assert.equal(/\bSparkles\b/.test(code), false, `Forbidden Sparkles in ${rel}`);
      assert.equal(code.includes("<Badge"), false, `Forbidden <Badge in ${rel}`);
      assert.equal(/\btext-\[(?:8|9|10)(?:\.\d+)?px\]/.test(code), false, `Sub-11px font in ${rel}`);
    }
  }
});
