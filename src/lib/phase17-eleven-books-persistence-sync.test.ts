import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

import { BOOK_IDS, isValidBookId, normalizeBookId } from "../app/api/_lib/book";
import {
  ATTEMPT_CATEGORIES,
  parseAttemptRows,
  parseReviewStateRows,
  parseWordNoteRows,
} from "../app/api/import/import-parsers";

const EXPECTED_ELEVEN_BOOKS = [
  "vision-one",
  "grade-7",
  "grade-8",
  "grade-9",
  "grade-11",
  "grade-12",
  "collocations",
  "hill-intro",
  "hill-elem",
  "hill-inter",
  "hill-adv",
] as const;

test("Phase 17.1: BOOK_IDS and isValidBookId recognize all 11 books including collocations and 4 L.A. Hill books", () => {
  assert.equal(BOOK_IDS.length, 11);
  for (const id of EXPECTED_ELEVEN_BOOKS) {
    assert.equal(isValidBookId(id), true, `Expected ${id} to be a valid book ID`);
    assert.equal(normalizeBookId(id), id);
  }
  assert.equal(isValidBookId("unknown-book"), false);
  assert.equal(isValidBookId(""), false);
  assert.equal(isValidBookId(null), false);
});

test("Phase 17.1: /api/notes and /api/srs import BOOK_IDS from ../_lib/book instead of hardcoding 6 school books", () => {
  const notesSrc = fs.readFileSync(path.resolve(process.cwd(), "src/app/api/notes/route.ts"), "utf8");
  const srsSrc = fs.readFileSync(path.resolve(process.cwd(), "src/app/api/srs/route.ts"), "utf8");

  assert.ok(notesSrc.includes("BOOK_IDS"), "Expected /api/notes/route.ts to use BOOK_IDS");
  assert.ok(srsSrc.includes("BOOK_IDS"), "Expected /api/srs/route.ts to use BOOK_IDS");
  assert.ok(
    !notesSrc.includes('["vision-one", "grade-7", "grade-8", "grade-9", "grade-11", "grade-12"]'),
    "Expected /api/notes/route.ts not to hardcode only 6 books",
  );
  assert.ok(
    !srsSrc.includes('["vision-one", "grade-7", "grade-8", "grade-9", "grade-11", "grade-12"]'),
    "Expected /api/srs/route.ts not to hardcode only 6 books",
  );
});

test("Phase 17.2: parseReviewStateRows and parseWordNoteRows preserve all 11 books on backup import", () => {
  const srsInput = EXPECTED_ELEVEN_BOOKS.map((book, idx) => ({
    book,
    cardKey: `word-${idx}`,
    cardType: "word",
    chapter: 1,
    ease: 2.5,
    interval: 4,
    reps: 2,
    lapses: 0,
    streak: 2,
    dueAt: "2026-11-15T00:00:00.000Z",
    lastGrade: 2,
  }));

  const parsedStates = parseReviewStateRows(srsInput);
  assert.equal(parsedStates.length, 11, "All 11 books must be preserved in parseReviewStateRows");
  assert.deepEqual(
    parsedStates.map((r) => r.book),
    [...EXPECTED_ELEVEN_BOOKS],
  );

  const notesInput = EXPECTED_ELEVEN_BOOKS.map((book, idx) => ({
    book,
    word: `term-${idx}`,
    note: `یادداشت تستی برای کتاب ${book}`,
  }));

  const parsedNotes = parseWordNoteRows(notesInput);
  assert.equal(parsedNotes.length, 11, "All 11 books must be preserved in parseWordNoteRows");
  assert.deepEqual(
    parsedNotes.map((r) => r.book),
    [...EXPECTED_ELEVEN_BOOKS],
  );
});

test("Phase 17.2: parseAttemptRows preserves game and challenge categories across all 11 books", () => {
  const sampleCategories = [
    "grammar", "vocabulary", "vocab", "all", "speed-quiz", "cloze", "wordle", "scramble",
    "memory", "sentence", "listen", "daily", "weekly", "mixed", "word-search",
    "flappy-quiz", "snakes-ladders", "crossword", "hangman", "sentence-builder",
    "duel", "duel-online", "listening-hunt", "adventure-map", "fps-shooter",
    "spelling-bee", "20-questions", "odd-one-out", "riddles", "proverbs",
    "connections", "falling", "srs", "reading", "speaking", "writing", "live-quiz",
  ];
  assert.deepEqual([...ATTEMPT_CATEGORIES], sampleCategories);

  const attemptsInput = sampleCategories.map((category, idx) => ({
    book: EXPECTED_ELEVEN_BOOKS[idx % EXPECTED_ELEVEN_BOOKS.length],
    category,
    lesson: 1,
    total: 10,
    correct: 8,
    duration: 45,
    name: "کاربر تست",
  }));

  const parsedAttempts = parseAttemptRows(attemptsInput);
  assert.equal(parsedAttempts.length, sampleCategories.length);
  assert.deepEqual(
    parsedAttempts.map((a) => a.category),
    sampleCategories,
  );
});
