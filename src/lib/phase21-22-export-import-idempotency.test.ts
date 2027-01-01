import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import {
  attemptSignature,
  dedupeAttemptRows,
  MAX_NOTES as IMPORT_MAX_NOTES,
  MAX_STATES as IMPORT_MAX_STATES,
  parseAttemptRows,
  parseReviewStateRows,
  parseWordNoteRows,
} from "../app/api/import/import-parsers";
import { MAX_STATES as SRS_MAX_STATES } from "../app/api/srs/route";
import {
  MAX_NOTES as EXPORT_MAX_NOTES,
  MAX_STATES as EXPORT_MAX_STATES,
} from "../app/api/export/route";
import { MAX_CARDS_PER_BOOK } from "./srs-sync";

test("Phase 21: SRS and Note caps are aligned across client sync, /api/srs, /api/export, and /api/import", () => {
  assert.equal(SRS_MAX_STATES, 6000);
  assert.equal(EXPORT_MAX_STATES, 6000);
  assert.equal(IMPORT_MAX_STATES, 6000);
  assert.equal(EXPORT_MAX_NOTES, 1500);
  assert.equal(IMPORT_MAX_NOTES, 1500);
  assert.equal(MAX_CARDS_PER_BOOK, 3000);
  assert.ok(
    MAX_CARDS_PER_BOOK <= SRS_MAX_STATES,
    "Client per-book SRS push cap must never exceed server MAX_STATES (preventing 413 Payload Too Large)",
  );

  // Verify parseReviewStateRows accepts > 3000 items up to 6000 across 11 books
  const largeStatesInput = Array.from({ length: 4500 }, (_, i) => ({
    book: i % 2 === 0 ? "vision-one" : "collocations",
    cardKey: `word-${i}`,
    cardType: "word",
    chapter: 1,
    ease: 2.5,
    interval: 3,
    reps: 1,
    lapses: 0,
    streak: 1,
    dueAt: "2026-05-01T00:00:00.000Z",
    lastGrade: 2,
  }));
  const parsedStates = parseReviewStateRows(largeStatesInput);
  assert.equal(parsedStates.length, 4500);

  // Verify parseWordNoteRows accepts > 500 items up to 1500 across 11 books
  const largeNotesInput = Array.from({ length: 1200 }, (_, i) => ({
    book: i % 2 === 0 ? "hill-inter" : "hill-adv",
    word: `term-${i}`,
    note: `یادداشت آموزشی شماره ${i}`,
  }));
  const parsedNotes = parseWordNoteRows(largeNotesInput);
  assert.equal(parsedNotes.length, 1200);
});

test("Phase 21: /api/export orders reviewState and wordNote by updatedAt desc with explicit take", () => {
  const exportRoutePath = path.join(process.cwd(), "src/app/api/export/route.ts");
  const content = fs.readFileSync(exportRoutePath, "utf8");

  const updatedAtMatches = content.match(/orderBy:\s*\{\s*updatedAt:\s*"desc"\s*\}/g) ?? [];
  assert.equal(
    updatedAtMatches.length,
    2,
    `Expected 2 queries (reviewState & wordNote) ordered by updatedAt: "desc" in /api/export/route.ts, found ${updatedAtMatches.length}`,
  );
  assert.ok(content.includes("take: MAX_STATES"));
  assert.ok(content.includes("take: MAX_NOTES"));
});

test("Phase 22: dedupeAttemptRows makes backup import 100% idempotent against existing DB attempts and intra-payload duplicates", () => {
  const rawPayload = [
    {
      book: "vision-one",
      category: "vocabulary",
      lesson: 1,
      total: 10,
      correct: 8,
      duration: 45,
      name: "آزمون درس ۱",
      createdAt: "2026-03-10T12:00:00.000Z",
    },
    // Exact duplicate inside the same backup payload
    {
      book: "vision-one",
      category: "vocabulary",
      lesson: 1,
      total: 10,
      correct: 8,
      duration: 45,
      name: "آزمون درس ۱",
      createdAt: "2026-03-10T12:00:00.000Z",
    },
    {
      book: "collocations",
      category: "speed-quiz",
      lesson: 2,
      total: 15,
      correct: 14,
      duration: 60,
      name: "کوییز سرعتی",
      createdAt: "2026-03-11T15:30:00.000Z",
    },
  ];

  const parsed = parseAttemptRows(rawPayload);
  assert.equal(parsed.length, 3);

  // First import: no existing DB signatures -> deduplicates the intra-payload duplicate (returns 2 unique rows)
  const firstImportRows = dedupeAttemptRows(parsed, []);
  assert.equal(firstImportRows.length, 2);

  // Second import (restoring the same backup again): existing DB has those 2 rows -> returns 0 new rows
  const existingDbSignatures = firstImportRows.map(attemptSignature);
  const secondImportRows = dedupeAttemptRows(parsed, existingDbSignatures);
  assert.equal(secondImportRows.length, 0);

  // Third import with 1 new attempt added to the backup: only the 1 new attempt is inserted
  const updatedPayload = [
    ...rawPayload,
    {
      book: "hill-adv",
      category: "cloze",
      lesson: 3,
      total: 20,
      correct: 19,
      duration: 90,
      name: "جای‌خالی پیشرفته",
      createdAt: "2026-03-12T09:15:00.000Z",
    },
  ];
  const thirdImportRows = dedupeAttemptRows(parseAttemptRows(updatedPayload), existingDbSignatures);
  assert.equal(thirdImportRows.length, 1);
  assert.equal(thirdImportRows[0]?.book, "hill-adv");
});
