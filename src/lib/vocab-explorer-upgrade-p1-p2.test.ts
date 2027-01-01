import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import type { VocabEntry } from "../data/types";
import { computeVocabStatusCounts, filterVocabEntries } from "../components/book/vocab/vocab-filter-bar";
import { clearPracticeIntent, setPracticeIntent, usePracticeIntent } from "./practice-intent";
import { VOICE_SPEED_OPTIONS } from "./voice-store";
import { resolveBestPhonetic } from "./word-clean";

const ROOT = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");

const SAMPLE_WORDS: VocabEntry[] = [
  { word: "ability", meaning: "توانایی، لیاقت، شایستگی", lesson: 1, lessonLabel: "درس ۱", pos: "n." },
  { word: "absolutely", meaning: "قطعاً، کاملاً", lesson: 1, lessonLabel: "درس ۱", pos: "adv." },
  { word: "access", meaning: "دسترسی", lesson: 1, lessonLabel: "درس ۱", pos: "n." },
  { word: "across", meaning: "در سراسر", lesson: 2, lessonLabel: "درس ۲", pos: "prep." },
];

test("فاز ۱ ارتقای کاوشگر واژگان: جداسازی چرخش کارت (isFlipped) از ثبت یادگیری (LearnToggle) و حفظ سرواژه انگلیسی در پشت کارت", () => {
  const cardSrc = read("src/components/book/vocab/vocab-card-item.tsx");
  const viewSrc = read("src/components/book/vocabulary-view.tsx");

  assert.ok(cardSrc.includes("export function LearnToggle"), "VocabCardItem must export dedicated LearnToggle button");
  assert.ok(cardSrc.includes("const [isFlipped, setIsFlipped] = useState(false)"), "VocabCardItem must maintain local isFlipped state");
  assert.ok(cardSrc.includes('isFlipped && "flipped"'), "Card 3D rotation must bind to isFlipped rather than isLearned");
  assert.equal(cardSrc.includes('isLearned && "flipped"'), false, "Card must not lock in flipped state when isLearned is true");
  assert.equal(cardSrc.includes("onClick={() => { onInspect?.(); onToggleLearned(); }}"), false, "Card body click must not auto-toggle isLearned");

  const flipBackIdx = cardSrc.indexOf("flip-back");
  assert.ok(flipBackIdx > 0, "flip-back section must exist");
  const flipBackSlice = cardSrc.slice(flipBackIdx);
  assert.ok(flipBackSlice.includes("{item.word}"), "flip-back must render English headword {item.word}");
  assert.ok(flipBackSlice.includes("{item.meaning}"), "flip-back must render Persian meaning {item.meaning}");

  assert.ok(
    viewSrc.includes("روی کارت بزن تا معنی و مثال را ببینی، و با دکمهٔ تیک (✓) واژه‌های یادگرفته را ثبت کن"),
    "VocabularyView subtitle must reflect decoupled flip and learn actions",
  );
});

test("فاز ۲ ارتقای کاوشگر واژگان: شمارنده‌ها و فیلتر ۴حالته وضعیت تسلط (all / unlearned / learned / starred) و پل تمرین فلش‌کارت", () => {
  const learnedSet = new Set(["ability", "absolutely"]);
  const starSet = new Set(["access"]);
  const isLearned = (w: string) => learnedSet.has(w);
  const hasStar = (w: string) => starSet.has(w);

  const counts = computeVocabStatusCounts(SAMPLE_WORDS, isLearned, hasStar);
  assert.deepEqual(counts, { all: 4, unlearned: 2, learned: 2, starred: 1 });

  assert.deepEqual(
    filterVocabEntries(SAMPLE_WORDS, "", "all", isLearned, hasStar).map((w) => w.word),
    ["ability", "absolutely", "access", "across"],
  );
  assert.deepEqual(
    filterVocabEntries(SAMPLE_WORDS, "", "unlearned", isLearned, hasStar).map((w) => w.word),
    ["access", "across"],
  );
  assert.deepEqual(
    filterVocabEntries(SAMPLE_WORDS, "", "learned", isLearned, hasStar).map((w) => w.word),
    ["ability", "absolutely"],
  );
  assert.deepEqual(
    filterVocabEntries(SAMPLE_WORDS, "", "starred", isLearned, hasStar).map((w) => w.word),
    ["access"],
  );
  assert.deepEqual(
    filterVocabEntries(SAMPLE_WORDS, "سراسر", "unlearned", isLearned, hasStar).map((w) => w.word),
    ["across"],
  );

  assert.equal(typeof usePracticeIntent, "function");
  setPracticeIntent({ tab: "cards", starredOnly: false, weakOnly: false, lesson: 2 });
  clearPracticeIntent();

  const gridSrc = read("src/components/book/vocab-card-grid.tsx");
  const flashcardSrc = read("src/components/book/flashcard-view.tsx");
  assert.ok(gridSrc.includes("<VocabStatusFilterBar"), "VocabCardGrid must render interactive VocabStatusFilterBar");
  assert.ok(gridSrc.includes("<VocabFilterEmptyState"), "VocabCardGrid must render VocabFilterEmptyState when filtered list is empty");
  assert.ok(flashcardSrc.includes("intent.lesson"), "FlashcardView must consume intent.lesson from VocabularyView bridge");
});

test("فاز ۳ و ۴ ارتقای کاوشگر واژگان: پالایش آوانگاری (resolveBestPhonetic)، غنی‌سازی بازرس (useWordAtlasDetails)، همگام‌سازی جدول و کنترل صدا", () => {
  assert.equal(resolveBestPhonetic("add", "/add/", "/æd/"), "/æd/");
  assert.equal(resolveBestPhonetic("add", "/add/"), "");
  assert.equal(resolveBestPhonetic("across", "/akross/", "/əˈkrɒs/"), "/əˈkrɒs/");
  assert.equal(resolveBestPhonetic("ability", "/ əˈbɪləti /", "/əˈbɪl.ə.ti/"), "/ əˈbɪləti /");

  const hookSrc = read("src/hooks/use-word-atlas-image.ts");
  const desktopInspectorSrc = read("src/components/book/vocab/desktop-word-inspector.tsx");
  const mobileSheetSrc = read("src/components/book/vocab/mobile-word-sheet.tsx");
  const tableSrc = read("src/components/book/vocab/vocab-table-view.tsx");

  assert.ok(hookSrc.includes("export function useWordAtlasDetails") && hookSrc.includes("fetchWordAtlasEntryDetails"));
  assert.ok(desktopInspectorSrc.includes("useWordAtlasDetails") && desktopInspectorSrc.includes("resolveBestPhonetic"));
  assert.ok(mobileSheetSrc.includes("useWordAtlasDetails") && mobileSheetSrc.includes("resolveBestPhonetic"));
  assert.ok(tableSrc.includes("LearnToggle") && tableSrc.includes("onInspect") && tableSrc.includes("resolveBestPhonetic"));

  const labels = VOICE_SPEED_OPTIONS.map((o) => o.label);
  assert.deepEqual(labels, ["آهسته", "شمرده", "طبیعی", "سریع"]);
  assert.ok(VOICE_SPEED_OPTIONS.every((o) => Boolean(o.hint)));

  for (const rel of [
    "src/lib/word-clean.ts",
    "src/hooks/use-word-atlas-image.ts",
    "src/lib/voice-store.ts",
    "src/components/book/vocab/vocab-filter-bar.tsx",
    "src/components/book/vocab/vocab-card-item.tsx",
    "src/components/book/vocab/desktop-word-inspector.tsx",
    "src/components/book/vocab/mobile-word-sheet.tsx",
    "src/components/book/vocab/vocab-table-view.tsx",
    "src/components/book/vocab-card-grid.tsx",
    "src/components/book/vocabulary-view.tsx",
    "src/components/book/flashcard-view.tsx",
    "src/lib/practice-intent.ts",
  ]) {
    const lines = read(rel).split("\n").length;
    assert.ok(lines <= 200, `${rel} has ${lines} lines (must be <= 200)`);
  }
});
