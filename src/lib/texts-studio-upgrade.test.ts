import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  computeReadingStats,
  DEFAULT_TEXTS_PREFS,
  isRoleTurnForLine,
  normalizeTextsPrefs,
  summarizeExerciseProgress,
} from "../components/book/texts/texts-prefs";
import { resolveValidTextLesson } from "../components/book/texts-view";
import { computeScrollProgressPercent } from "../components/book/texts/use-reading-scroll-progress";
import { flattenParagraphSentences, splitEnglishSentences } from "../components/book/texts/sentence-splitter";
import { pickWarmupWords } from "../components/book/texts/warmup-store";
import { buildReadingCloze } from "../components/book/texts/reading-cloze-engine";
import { compareSpokenToTarget, evaluateDraftKeywords } from "../components/book/texts/sentence-match";
import {
  getStoryBookPalette,
  getStoryMedia,
  isStoryIllustrationEligible,
  STORY_MEDIA_BY_ID,
} from "../components/book/texts/story-media";

test("Phase 1 & 4: normalizeTextsPrefs validates and falls back safely for all preference fields", () => {
  assert.equal(DEFAULT_TEXTS_PREFS.translationMode, "blur");
  assert.equal(DEFAULT_TEXTS_PREFS.readingLayout, "stacked");
  assert.deepEqual(normalizeTextsPrefs(null), DEFAULT_TEXTS_PREFS);
  assert.deepEqual(normalizeTextsPrefs("invalid"), DEFAULT_TEXTS_PREFS);

  const custom = normalizeTextsPrefs({
    translationMode: "visible",
    readingLayout: "side-by-side",
    highlightTargetWords: false,
    fontScale: "large",
    rolePlaySpeaker: "second",
  });
  assert.equal(custom.translationMode, "visible");
  assert.equal(custom.readingLayout, "side-by-side");
  assert.equal(custom.highlightTargetWords, false);
  assert.equal(custom.fontScale, "large");
  assert.equal(custom.rolePlaySpeaker, "second");

  const fallback = normalizeTextsPrefs({
    translationMode: "unknown",
    readingLayout: "grid-99",
    highlightTargetWords: "yes",
    fontScale: "huge",
    rolePlaySpeaker: "third",
  });
  assert.deepEqual(fallback, DEFAULT_TEXTS_PREFS);
  assert.equal(computeScrollProgressPercent(500, 1200, 800), 0);
  assert.equal(computeScrollProgressPercent(-900, 1200, 800), 100);
});

test("Phase 1 & 4: computeReadingStats accurately calculates word count, estimated minutes, paragraph count, and matched target vocabulary", () => {
  const paragraphs = [
    { en: "Endangered animals need natural habitats to survive in the wild." },
    { en: "Protecting biodiversity is our shared global responsibility!" },
  ];
  const targets = new Set(["endangered", "biodiversity", "habitats", "unmatched"]);
  const stats = computeReadingStats(paragraphs, targets);

  assert.equal(stats.paragraphCount, 2);
  assert.equal(stats.wordCount, 17);
  assert.equal(stats.estimatedMinutes, 1);
  assert.equal(stats.targetVocabCount, 3);
});

test("Phase 2, 3 & 4: isRoleTurnForLine, summarizeExerciseProgress, and resolveValidTextLesson work deterministically", () => {
  assert.equal(isRoleTurnForLine("all", 0), false);
  assert.equal(isRoleTurnForLine("all", 1), false);
  assert.equal(isRoleTurnForLine("first", 0), true);
  assert.equal(isRoleTurnForLine("first", 1), false);
  assert.equal(isRoleTurnForLine("second", 0), false);
  assert.equal(isRoleTurnForLine("second", 1), true);

  const summary = summarizeExerciseProgress(4, {
    0: "correct",
    1: "review",
    2: "correct",
  });
  assert.equal(summary.totalItems, 4);
  assert.equal(summary.answeredCount, 3);
  assert.equal(summary.correctCount, 2);
  assert.equal(summary.reviewCount, 1);
  assert.equal(summary.percent, 75);

  const tabs = [{ lesson: 1 }, { lesson: 2 }, { lesson: 3 }];
  assert.equal(resolveValidTextLesson(3, tabs), 3);
  assert.equal(resolveValidTextLesson(99, tabs), 1);
  assert.equal(resolveValidTextLesson(1, tabs, 2), 2);
});

test("Phase 4: all Reading & Conversation Studio modules strictly obey the <= 200 raw lines ceiling", () => {
  const studioFiles = [
    "src/components/book/texts/texts-prefs.ts",
    "src/components/book/texts/texts-studio-store.ts",
    "src/components/book/texts/lesson-toolbar.tsx",
    "src/components/book/texts/reading-settings-popover.tsx",
    "src/components/book/texts/reading-progress-rail.tsx",
    "src/components/book/texts/reading-switcher-tabs.tsx",
    "src/components/book/texts/sentence-splitter.ts",
    "src/components/book/texts/use-sentence-audio.ts",
    "src/components/book/texts/sticky-audio-mini-player.tsx",
    "src/components/book/texts/reading-completion-card.tsx",
    "src/components/book/texts/warmup-store.ts",
    "src/components/book/texts/pre-reading-warmup.tsx",
    "src/components/book/texts/reading-cloze-engine.ts",
    "src/components/book/texts/cloze-word-bank.tsx",
    "src/components/book/texts/reading-cloze-mode.tsx",
    "src/components/book/texts/saved-sentences-store.ts",
    "src/components/book/texts/sentence-match.ts",
    "src/components/book/texts/sentence-explain-panel.tsx",
    "src/components/book/texts/sentence-shadowing-panel.tsx",
    "src/components/book/texts/sentence-study-drawer.tsx",
    "src/components/book/texts/reading-draft-feedback.tsx",
    "src/components/book/notebook/saved-sentences-panel.tsx",
    "src/components/book/texts/use-reading-scroll-progress.ts",
    "src/components/book/texts/use-sequential-audio.ts",
    "src/components/book/texts/conversation-card.tsx",
    "src/components/book/texts/story-style-palettes.ts",
    "src/components/book/texts/story-media/hill-adv/index.ts",
    "src/components/book/texts/story-media/hill-adv/part-01.ts",
    "src/components/book/texts/story-media/hill-adv/part-02.ts",
    "src/components/book/texts/story-media/hill-adv/part-03.ts",
    "src/components/book/texts/story-media-registry.ts",
    "src/components/book/texts/story-media.ts",
    "src/components/book/texts/story-hero-banner.tsx",
    "src/components/book/texts/story-magazine-scene.tsx",
    "src/components/book/texts/reading-exercise-block.tsx",
    "src/components/book/texts/reading-card.tsx",
    "src/components/book/texts-view.tsx",
    "src/components/book/word-lookup.tsx",
  ];

  for (const rel of studioFiles) {
    const full = path.join(process.cwd(), rel);
    const rawLines = fs.readFileSync(full, "utf8").split("\n").length;
    assert.ok(rawLines <= 200, `${rel} has ${rawLines} lines (exceeds 200 line ceiling)`);
  }
});

test("Phase 1.3: splitEnglishSentences preserves abbreviations and flattens paragraph/sentence indices", () => {
  const s1 = splitEnglishSentences(
    "Mr. Marsh met Dr. Hill at 9.30 a.m. in the U.K. Did they talk, e.g. about driving? Yes!",
  );
  assert.deepEqual(s1, [
    "Mr. Marsh met Dr. Hill at 9.30 a.m. in the U.K.",
    "Did they talk, e.g. about driving?",
    "Yes!",
  ]);

  const flat = flattenParagraphSentences([
    { en: "First sentence. Second one." },
    { en: "Another paragraph." },
  ]);
  assert.equal(flat.items.length, 3);
  assert.deepEqual(flat.items[1], {
    flatIndex: 1,
    paragraphIndex: 0,
    sentenceIndex: 1,
    text: "Second one.",
  });
  assert.equal(flat.items[2].paragraphIndex, 1);
  assert.equal(flat.items[2].sentenceIndex, 0);
});

test("Phase 2: drawer mode normalization, pickWarmupWords, and buildReadingCloze work deterministically", () => {
  assert.equal(normalizeTextsPrefs({ translationMode: "drawer" }).translationMode, "drawer");

  const pv = {
    lessonVocabMatches: [
      { word: "protect", meaning: "محافظت کردن", lesson: 1, lessonLabel: "درس ۱" },
      { word: "habitat", meaning: "زیستگاه، محل زندگی", lesson: 1, lessonLabel: "درس ۱" },
      { word: "wildlife", meaning: "حیات وحش", lesson: 1, lessonLabel: "درس ۱" },
    ],
    otherBookVocabMatches: [
      { word: "endangered", meaning: "در خطر انقراض", lesson: 2, lessonLabel: "درس ۲" },
    ],
    totalMatchedCount: 4,
  };
  assert.deepEqual(pickWarmupWords(pv, 3).map((w) => w.word), ["protect", "habitat", "wildlife"]);

  const cloze = buildReadingCloze(
    [{ en: "We protected endangered wildlife in their natural habitats." }],
    pv,
    6,
  );
  assert.ok(cloze.blanks.length >= 3);
  assert.equal(cloze.bank.length, cloze.blanks.length);
  const rebuilt = cloze.paragraphs[0]
    .map((s) => (s.kind === "text" ? s.value : s.answer))
    .join("");
  assert.equal(rebuilt, "We protected endangered wildlife in their natural habitats.");

  const fallbackCloze = buildReadingCloze(
    [{ en: "Travelers frequently admire historic architecture across quiet villages." }],
    { lessonVocabMatches: [], otherBookVocabMatches: [], totalMatchedCount: 0 },
    5,
  );
  assert.ok(fallbackCloze.blanks.length >= 3);
});

test("Phase 3: compareSpokenToTarget and evaluateDraftKeywords score accuracy and keyword overlap deterministically", () => {
  const cmp = compareSpokenToTarget(
    "Harry Marsh was a driving examiner.",
    "harry marsh was driving examiner",
  );
  assert.equal(cmp.totalCount, 6);
  assert.equal(cmp.matchedCount, 5);
  assert.equal(cmp.scorePct, 83);
  assert.equal(cmp.words.find((w) => w.word === "a")?.matched, false);

  const fb = evaluateDraftKeywords(
    "He was testing people for a driving licence",
    "Harry was a driving examiner who tested people.",
  );
  assert.ok(fb.overlapPct >= 50);
  assert.ok(fb.matched.includes("driving"));
  assert.ok(fb.matched.includes("people"));
  assert.ok(fb.missing.includes("examiner"));
  assert.equal(fb.readiness, "partial");

  const explainSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/book/texts/sentence-explain-panel.tsx"),
    "utf8",
  );
  assert.ok(explainSrc.includes('"/api/tutor"'));
  assert.equal(explainSrc.includes('"/api/explain"'), false);
});

test("Phase 0 & 4: story illustrations obey eligibility, WebP budget, zero-orphan, lazy loading, and <=200 line shard rules", () => {
  for (const id of ["hill-adv", "hill-inter", "hill-elem", "hill-intro"]) {
    assert.equal(isStoryIllustrationEligible(id), true, `${id} should be eligible`);
    assert.ok(getStoryBookPalette(id), `${id} should have an art direction palette`);
  }
  for (const schoolId of [
    "vision-one",
    "vision-one-l1-r1",
    "grade-7",
    "grade-8",
    "grade-9",
    "grade-11",
    "grade-12",
    "collocations",
  ]) {
    assert.equal(isStoryIllustrationEligible(schoolId), false, `${schoolId} must remain text-first`);
    assert.equal(getStoryMedia(schoolId), undefined);
  }

  // Recursive <=200 line check for all sharded story-media files
  const mediaRoot = path.join(process.cwd(), "src/components/book/texts/story-media");
  const walk = (dir: string): string[] =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((ent) => {
      const full = path.join(dir, ent.name);
      return ent.isDirectory() ? walk(full) : ent.name.endsWith(".ts") ? [full] : [];
    });
  for (const file of walk(mediaRoot)) {
    const rawLines = fs.readFileSync(file, "utf8").split("\n").length;
    assert.ok(rawLines <= 200, `${file} has ${rawLines} lines (exceeds 200 line ceiling)`);
  }

  // Registry integrity: eligibility, .webp format, file existence, uniqueness, zero orphans, budget
  const referenced = new Set<string>();
  const storiesDir = path.join(process.cwd(), "public/images/stories");
  for (const [storyId, media] of Object.entries(STORY_MEDIA_BY_ID)) {
    assert.equal(isStoryIllustrationEligible(storyId), true, `Ineligible key in registry: ${storyId}`);
    const paths = [media.heroImage, ...Object.values(media.scenes).map((s) => s.src)];
    for (const relUrl of paths) {
      assert.ok(relUrl.startsWith("/images/stories/"), `Unexpected asset prefix: ${relUrl}`);
      assert.ok(relUrl.endsWith(".webp"), `Story image must be optimized .webp: ${relUrl}`);
      const fileName = path.basename(relUrl);
      assert.equal(referenced.has(fileName), false, `Duplicate story asset reference: ${fileName}`);
      referenced.add(fileName);
      assert.ok(fs.existsSync(path.join(storiesDir, fileName)), `Missing story asset: ${fileName}`);
    }
  }

  const diskFiles = fs.readdirSync(storiesDir).filter((n) => !n.startsWith("."));
  let totalBytes = 0;
  for (const name of diskFiles) {
    assert.ok(referenced.has(name), `Orphan unreferenced asset in public/images/stories: ${name}`);
    totalBytes += fs.statSync(path.join(storiesDir, name)).size;
  }
  assert.ok(totalBytes < 80 * 1024 * 1024, `public/images/stories exceeded 80 MB budget: ${totalBytes}`);
  assert.ok(
    totalBytes / Math.max(1, diskFiles.length) < 250 * 1024,
    `Average story image exceeded 250 KB budget`,
  );

  // Lazy/eager loading guardrails
  const magSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/book/texts/story-magazine-scene.tsx"),
    "utf8",
  );
  assert.ok(magSrc.includes(`loading="lazy"`), "story-magazine-scene.tsx must lazy-load scene images");
  assert.ok(magSrc.includes(`decoding="async"`), "story-magazine-scene.tsx must decode asynchronously");
  const focusSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/book/texts/story-focus-mode.tsx"),
    "utf8",
  );
  assert.ok(focusSrc.includes(`loading="lazy"`), "story-focus-mode.tsx must lazy-load scene images");
  const heroSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/book/texts/story-hero-banner.tsx"),
    "utf8",
  );
  assert.ok(heroSrc.includes(`loading="eager"`), "story-hero-banner.tsx must eager-load hero cover");
  assert.ok(heroSrc.includes(`fetchPriority="high"`), "story-hero-banner.tsx must prioritize hero cover");
});
