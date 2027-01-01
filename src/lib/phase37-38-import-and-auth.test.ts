import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { NextRequest } from "next/server";
import { db } from "./db";
import {
  ATTEMPT_CATEGORIES,
  MAX_IMPORT_LESSON,
  parseAttemptRows,
  parseWordNoteRows,
} from "../app/api/import/import-parsers";
import { mergeImportedProgressRows } from "../app/api/import/route";
import { VALID_CHALLENGE_CATEGORIES } from "../app/api/class/_lib/challenge-service";
import {
  findUserByUsernameCaseInsensitive,
  hashPin,
  verifyPin,
} from "./auth";
import { POST as postRegister } from "../app/api/auth/register/route";

test("Phase 37.1: parseWordNoteRows normalizes word keys to lowercase and parseAttemptRows supports all 16 challenge games and lessons 0..50", () => {
  assert.equal(MAX_IMPORT_LESSON, 50);

  for (const gameCat of VALID_CHALLENGE_CATEGORIES) {
    assert.ok(
      (ATTEMPT_CATEGORIES as readonly string[]).includes(gameCat),
      `Expected ATTEMPT_CATEGORIES to include challenge game '${gameCat}'`,
    );
  }

  const parsedNotes = parseWordNoteRows([
    { book: "vision-one", word: "  Abandon  ", note: "ترک کردن (اول)" },
    { book: "vision-one", word: "abandon", note: "ترک کردن (تکراری)" },
    { book: "collocations", word: "Make   Progress", note: "پیشرفت کردن" },
  ]);
  assert.equal(parsedNotes.length, 2);
  assert.equal(parsedNotes[0]?.word, "abandon");
  assert.equal(parsedNotes[0]?.note, "ترک کردن (اول)");
  assert.equal(parsedNotes[1]?.word, "make progress");

  const parsedAttempts = parseAttemptRows([
    { book: "collocations", category: "  Hangman ", lesson: 48, total: 10, correct: 9, duration: 35 },
    { book: "hill-adv", category: "fps-shooter", lesson: 75, total: 8, correct: 8, duration: 40 },
  ]);
  assert.equal(parsedAttempts.length, 2);
  assert.equal(parsedAttempts[0]?.category, "hangman");
  assert.equal(parsedAttempts[0]?.lesson, 48);
  assert.equal(parsedAttempts[1]?.category, "fps-shooter");
  assert.equal(parsedAttempts[1]?.lesson, 50);
});

test("Phase 37.2: mergeImportedProgressRows merges backup progress with existing server rows via mergeProgressValue without data loss", () => {
  const existingServerRows = [
    { key: "visionone:learned:vision-one", value: JSON.stringify(["abandon", "keen"]) },
    { key: "visionone:streak", value: "21" },
    { key: "visionone:book:vision-one:notes", value: JSON.stringify({ abandon: "یادداشت سرور" }) },
  ];
  const backupIncomingRows = [
    { key: "visionone:learned:vision-one", value: JSON.stringify(["keen", "jealous"]) },
    { key: "visionone:streak", value: "9" },
    { key: "visionone:book:vision-one:notes", value: JSON.stringify({ oath: "یادداشت بکاپ" }) },
  ];

  const merged = new Map(
    mergeImportedProgressRows(existingServerRows, backupIncomingRows).map((r) => [r.key, r.value]),
  );

  assert.deepEqual(JSON.parse(merged.get("visionone:learned:vision-one")!), [
    "abandon",
    "keen",
    "jealous",
  ]);
  assert.equal(merged.get("visionone:streak"), "21");
  assert.deepEqual(JSON.parse(merged.get("visionone:book:vision-one:notes")!), {
    abandon: "یادداشت سرور",
    oath: "یادداشت بکاپ",
  });
});

test("Phase 38.1: findUserByUsernameCaseInsensitive and POST /api/auth/register prevent case-variant duplicate accounts and allow mobile case-insensitive lookup", async () => {
  const stamp = Date.now().toString(36).slice(-6);
  const canonicalUsername = `AliUser_${stamp}`;
  const lowerVariant = canonicalUsername.toLowerCase();
  const upperVariant = canonicalUsername.toUpperCase();

  const user = await db.user.create({
    data: {
      username: canonicalUsername,
      pinHash: hashPin("1234"),
      grade: "دهم",
    },
  });

  try {
    const foundLower = await findUserByUsernameCaseInsensitive(lowerVariant);
    const foundUpper = await findUserByUsernameCaseInsensitive(upperVariant);
    assert.equal(foundLower?.id, user.id);
    assert.equal(foundUpper?.id, user.id);
    assert.equal(verifyPin("1234", foundLower!.pinHash), true);

    const dupReq = new NextRequest("http://localhost:3000/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": `10.38.0.${stamp.charCodeAt(0)}` },
      body: JSON.stringify({
        username: lowerVariant,
        pin: "5678",
        grade: "دهم",
      }),
    });
    const dupRes = await postRegister(dupReq);
    assert.equal(dupRes.status, 409);
  } finally {
    await db.user.delete({ where: { id: user.id } });
  }

  for (const rel of [
    "src/app/api/import/import-parsers.ts",
    "src/app/api/import/route.ts",
    "src/lib/auth.ts",
    "src/app/api/auth/register/route.ts",
  ]) {
    const lines = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8").split("\n").length;
    assert.ok(lines <= 200, `Expected ${rel} <= 200 raw lines, got ${lines}`);
  }
});
