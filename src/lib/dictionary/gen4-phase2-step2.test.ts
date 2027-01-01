import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it } from "node:test";
import type { DictEntry, VocabEntry } from "@/data/types";
import { generateQuickDictQuiz, hasAnswerLeakInPrompt } from "./quick-quiz-generator";

const SAMPLE_DICT: DictEntry[] = [
  {
    word: "comb",
    phonetic: "/kəʊm/",
    pos: "v.",
    definition: "to make your hair neat",
    examples: ["She combed her hair before leaving the house."],
    lesson: 1,
    lessonLabel: "درس ۱",
  },
  {
    word: "protect",
    phonetic: "/prəˈtekt/",
    pos: "v.",
    definition: "to keep someone or something safe",
    examples: ["We must protect the environment for future generations."],
    lesson: 1,
    lessonLabel: "درس ۱",
  },
  {
    word: "decision",
    phonetic: "/dɪˈsɪʒən/",
    pos: "n.",
    definition: "a choice you make after thinking",
    examples: ["That was a brave decision to make on your own."],
    lesson: 2,
    lessonLabel: "درس ۲",
  },
];

const SAMPLE_VOCAB: VocabEntry[] = [
  { word: "comb", meaning: "شانه زدن", lesson: 1, lessonLabel: "درس ۱" },
  { word: "protect", meaning: "محافظت کردن", lesson: 1, lessonLabel: "درس ۱" },
  { word: "decision", meaning: "تصمیم", lesson: 2, lessonLabel: "درس ۲" },
  { word: "attention", meaning: "توجه", lesson: 2, lessonLabel: "درس ۲" },
  { word: "effort", meaning: "تلاش", lesson: 3, lessonLabel: "درس ۳" },
  { word: "mistake", meaning: "اشتباه", lesson: 3, lessonLabel: "درس ۳" },
];

describe("Gen 4 Phase 2 · Step 2.2 — 30-second Quick Quiz from recent & starred words", () => {
  it("prioritizes recent and starred words, produces unique questions with 4 unique options, and never leaks answers", () => {
    const questions = generateQuickDictQuiz({
      recentWords: ["comb", "Comb", "decision"],
      starredWords: ["protect", "attention", "effort"],
      bookDictionary: SAMPLE_DICT,
      bookVocab: SAMPLE_VOCAB,
      count: 5,
      seed: 42,
    });

    assert.equal(questions.length, 5);
    const seenHeadwords = new Set<string>();
    for (const q of questions) {
      const norm = q.headword.toLowerCase();
      assert.equal(seenHeadwords.has(norm), false, `Duplicate headword in quiz: ${q.headword}`);
      seenHeadwords.add(norm);

      assert.equal(q.options.length, 4, `Expected 4 options for ${q.headword}`);
      assert.equal(new Set(q.options.map((o) => o.toLowerCase())).size, 4, `Duplicate options for ${q.headword}`);
      assert.equal(q.options[q.correctIndex], q.answerLabel);
      assert.equal(
        hasAnswerLeakInPrompt(q.promptBody, q.answerLabel),
        false,
        `Answer leaked in promptBody for ${q.headword}: "${q.promptBody}"`,
      );
      if (q.kind === "cloze" || q.kind === "collocation") {
        assert.ok(q.promptBody.includes("_____"), `Expected blank in ${q.kind} prompt: ${q.promptBody}`);
      }
    }

    assert.equal(questions[0]?.source, "recent");
    assert.ok(questions.some((q) => q.source === "starred"), "Starred words must be included");
    assert.ok(questions.some((q) => q.kind === "cloze"), "Should generate real example cloze questions");
    assert.ok(questions.some((q) => q.kind === "collocation"), "Should generate collocation questions");
  });

  it("masks repeated occurrences of the target word inside the same example sentence to prevent leaks", () => {
    const questions = generateQuickDictQuiz({
      recentWords: ["comb"],
      starredWords: [],
      bookDictionary: [
        {
          word: "comb",
          phonetic: "/kəʊm/",
          pos: "n.",
          definition: "a flat object with teeth",
          examples: ["Use a comb to comb your hair neatly."],
          lesson: 1,
          lessonLabel: "درس ۱",
        },
      ],
      bookVocab: [],
      count: 3,
      seed: 7,
    });

    const combQ = questions.find((q) => q.headword.toLowerCase() === "comb");
    assert.ok(combQ, "Expected question for comb");
    assert.equal(hasAnswerLeakInPrompt(combQ.promptBody, "comb"), false);
  });

  it("gracefully falls back to active book and collocation bank when recent and starred lists are completely empty", () => {
    const fromBook = generateQuickDictQuiz({
      recentWords: [],
      starredWords: [],
      bookDictionary: SAMPLE_DICT,
      bookVocab: SAMPLE_VOCAB,
      count: 4,
      seed: 101,
    });
    assert.equal(fromBook.length, 4);
    assert.ok(fromBook.every((q) => q.source === "book"));

    const totallyEmptyInputs = generateQuickDictQuiz({
      recentWords: [],
      starredWords: [],
      bookDictionary: [],
      bookVocab: [],
      count: 3,
      seed: 202,
    });
    assert.equal(totallyEmptyInputs.length, 3, "Even with empty book arrays, collocation bank fallback must yield 3 questions");
  });

  it("respects file line ceilings, Zero-Pill discipline, and DictionaryView wiring", () => {
    const root = process.cwd();
    const limits: [string, number][] = [
      ["src/lib/dictionary/quick-quiz-generator.ts", 200],
      ["src/components/book/dictionary/dict-quick-quiz-panel.tsx", 200],
      ["src/components/book/dictionary/dict-quick-quiz-summary.tsx", 200],
      ["src/components/book/dictionary-view.tsx", 155],
    ];
    for (const [rel, maxLines] of limits) {
      const src = readFileSync(resolve(root, rel), "utf8");
      const lines = src.split("\n").length;
      assert.ok(lines <= maxLines, `${rel} exceeded ceiling (${lines} > ${maxLines})`);
      assert.equal(src.includes("rounded-full"), false, `${rel} must not contain rounded-full`);
    }

    const viewSrc = readFileSync(resolve(root, "src/components/book/dictionary-view.tsx"), "utf8");
    assert.ok(viewSrc.includes("DictQuickQuizTrigger") && viewSrc.includes("DictQuickQuizPanel"));

    const panelSrc = readFileSync(resolve(root, "src/components/book/dictionary/dict-quick-quiz-panel.tsx"), "utf8");
    assert.ok(panelSrc.includes("seedReviewWithSentence") && panelSrc.includes("seedReviewFromQuiz"));
  });
});
