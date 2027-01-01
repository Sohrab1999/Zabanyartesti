import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { VocabEntry } from "@/data/types";
import {
  buildDeepLinkUrl,
  describeDeepLinkTarget,
  MAX_LESSON,
  parseDeepLink,
} from "@/lib/deep-link";
import {
  consumePendingClassInvite,
  hasPendingClassInvite,
  peekPendingClassInvite,
  setPendingClassInvite,
} from "@/lib/class-invite-store";
import { buildQrSvg } from "@/lib/qr-svg";
import { buildShellUrl, parseShellUrlState } from "@/components/book/shell/shell-url-sync";
import {
  buildBatchRanges,
  computePrintJobStats,
  DEFAULT_PRINT_OPTIONS,
  formatTeacherBrochureBadge,
  pickPreviewEntry,
  readPrintPrefs,
  sanitizeClassCodeInput,
} from "@/components/book/flashcard/print-brochure-helpers";
import { buildSheets } from "@/components/book/flashcard/print-template-builder";

function makeEntries(count: number): VocabEntry[] {
  return Array.from({ length: count }, (_, idx) => ({
    word: `word-${idx + 1}`,
    meaning: `معنی ${idx + 1}`,
    lesson: (idx % 3) + 1,
    lessonLabel: `درس ${(idx % 3) + 1}`,
    phonetic: idx === 1 ? "/wɜːrd/" : undefined,
    example: idx === 1 ? "This is a sample sentence." : undefined,
  }));
}

describe("Print Flashcards, Teacher Brochure & Deep-Link Sharing Studio Upgrade", () => {
  it("computes accurate A4 paper sheets, page counts, and batch ranges", () => {
    const duplex = computePrintJobStats(20, { mode: "duplex", maxCardsLimit: 16 });
    assert.equal(duplex.cardCount, 16);
    assert.equal(duplex.paperSheets, 2);
    assert.equal(duplex.sheetPages, 4);
    assert.equal(duplex.oversized, true);

    const single = computePrintJobStats(20, { mode: "single", maxCardsLimit: 32 });
    assert.equal(single.cardCount, 20);
    assert.equal(single.paperSheets, 3);
    assert.equal(single.sheetPages, 3);
    assert.equal(single.oversized, false);

    assert.deepEqual(buildBatchRanges(0, 64), []);
    const collBatches = buildBatchRanges(706, 64);
    assert.equal(collBatches.length, 12);
    assert.deepEqual(collBatches[0], { index: 0, start: 0, end: 64, count: 64 });
    assert.deepEqual(collBatches[11], { index: 11, start: 704, end: 706, count: 2 });
  });

  it("builds horizontally mirrored duplex sheets and compact single-sided study sheets", () => {
    const sample = makeEntries(4);
    const duplexSheets = buildSheets(sample, "duplex");
    assert.equal(duplexSheets.length, 2);
    assert.equal(duplexSheets[0][0]?.word, "word-1");
    assert.equal(duplexSheets[0][1]?.word, "word-2");
    assert.equal(duplexSheets[1][0]?.word, "word-2");
    assert.equal(duplexSheets[1][1]?.word, "word-1");

    const singleSheets = buildSheets(sample, "single");
    assert.equal(singleSheets.length, 1);
    assert.equal(singleSheets[0].length, 4);

    const preview = pickPreviewEntry(sample);
    assert.equal(preview?.word, "word-2");
  });

  it("formats and sanitizes teacher brochure personalization with Persian/Arabic 6-digit class codes", () => {
    const empty = formatTeacherBrochureBadge({});
    assert.equal(empty.hasInfo, false);
    assert.equal(empty.teacherLine, "");
    assert.equal(empty.classCodeFormatted, "");
    assert.equal(empty.classCodeDisplay, "");
    assert.equal(empty.isValidClassCode, false);

    assert.equal(sanitizeClassCodeInput("۴۸۲-۹۱۵"), "482915");
    assert.equal(sanitizeClassCodeInput("٤٨٢ ٩١٥٩٩"), "482915");

    const persianFull = formatTeacherBrochureBadge({
      teacherName: "  استاد احمدی ",
      schoolOrClass: "دبیرستان البرز",
      classCode: "۴۸۲۹۱۵",
    });
    assert.equal(persianFull.hasInfo, true);
    assert.equal(persianFull.teacherLine, "دبیر: استاد احمدی · دبیرستان البرز");
    assert.equal(persianFull.classCodeFormatted, "482915");
    assert.equal(persianFull.classCodeDisplay, "482 915");
    assert.equal(persianFull.isValidClassCode, true);

    const partialInvalid = formatTeacherBrochureBadge({ classCode: "ab-12#99z" });
    assert.equal(partialInvalid.classCodeFormatted, "1299");
    assert.equal(partialInvalid.classCodeDisplay, "129 9");
    assert.equal(partialInvalid.isValidClassCode, false);
  });

  it("generates valid offline ISO/IEC 18004 QR Code vector matrices and SVG paths", () => {
    const shortQr = buildQrSvg("https://visionone.app/?book=vision-one&view=class&class=482915", 4);
    assert.equal(shortQr.size, 17 + shortQr.version * 4);
    assert.equal(shortQr.viewBoxSize, shortQr.size + 8);
    assert.ok(shortQr.path.startsWith("M") && shortQr.path.includes("z"));
    // الگوی سه گوشهٔ Finder (مرکز ۳×۳ تیره، حاشیه ۵×۵ سفید، کادر ۷×۷ تیره)
    for (const [r0, c0] of [[0, 0], [0, shortQr.size - 7], [shortQr.size - 7, 0]]) {
      assert.equal(shortQr.matrix[r0][c0], true);
      assert.equal(shortQr.matrix[r0 + 1][c0 + 1], false);
      assert.equal(shortQr.matrix[r0 + 3][c0 + 3], true);
      assert.equal(shortQr.matrix[r0 + 6][c0 + 6], true);
    }
    // ماژول ثابت تیره (Dark Module) استاندارد ISO
    assert.equal(shortQr.matrix[shortQr.size - 8][8], true);

    const longUrl = `https://visionone.app/?book=collocations&lesson=50&view=chapter&ref=${"x".repeat(100)}`;
    const longQr = buildQrSvg(longUrl, 4);
    assert.ok(longQr.version >= 7, `Expected QR version >= 7 for 150+ byte URL, got ${longQr.version}`);
    assert.equal(longQr.matrix.length, longQr.size);
  });

  it("builds, parses (including rewards view, lessons 35..50, and class invites), and describes deep-link targets cleanly", () => {
    const url = buildDeepLinkUrl("https://visionone.app/", {
      book: "vision-one",
      lesson: 2,
      view: "rewards",
    });
    assert.equal(url, "https://visionone.app/?book=vision-one&lesson=2&view=rewards");

    const parsed = parseDeepLink("?book=vision-one&lesson=2&view=rewards");
    assert.equal(parsed.book, "vision-one");
    assert.equal(parsed.lesson, 2);
    assert.equal(parsed.view, "rewards");

    const label = describeDeepLinkTarget(parsed);
    assert.ok(label.includes("درس ۲"), `Expected Persian lesson digit in "${label}"`);
    assert.ok(label.includes("جایزه‌ها"));

    const coll35 = parseDeepLink("?book=collocations&lesson=35&view=chapter");
    assert.equal(coll35.book, "collocations");
    assert.equal(coll35.lesson, 35);
    assert.equal(coll35.view, "chapter");
    assert.ok(describeDeepLinkTarget(coll35).includes("درس ۳۵"));
    assert.equal(parseDeepLink("?book=collocations&lesson=50").lesson, 50);
    assert.equal(parseDeepLink("?book=collocations&lesson=61").lesson, undefined);
    assert.equal(
      buildDeepLinkUrl("https://visionone.app", { book: "collocations", lesson: 50, view: "chapter" }),
      "https://visionone.app/?book=collocations&lesson=50&view=chapter",
    );

    const classLink = parseDeepLink("?book=vision-one&view=class&class=482915");
    assert.equal(classLink.classCode, "482915");
    assert.ok(describeDeepLinkTarget(classLink).includes("عضویت در کلاس ۴۸۲۹۱۵"));

    const persianClass = parseDeepLink("?class=۴۸۲۹۱۵");
    assert.equal(persianClass.classCode, "482915");
    assert.equal(parseDeepLink("?class=AB1234").classCode, undefined);
    assert.equal(parseDeepLink("?class=12345").classCode, undefined);

    const builtClass = buildDeepLinkUrl("https://visionone.app/", {
      book: "vision-one",
      view: "class",
      classCode: "۴۸۲۹۱۵",
    });
    assert.equal(builtClass, "https://visionone.app/?book=vision-one&view=class&class=482915");
    assert.equal(MAX_LESSON, 60);

    const shell35 = parseShellUrlState("?book=collocations&lesson=35&view=chapter");
    assert.equal(shell35.book, "collocations");
    assert.equal(shell35.lesson, 35);
    assert.equal(
      buildShellUrl("collocations", "chapter", "", "/", 35),
      "/?book=collocations&view=chapter&lesson=35",
    );
  });

  it("stores, normalizes Persian digits, peeks, and single-consumes class invite codes", () => {
    consumePendingClassInvite();
    assert.equal(hasPendingClassInvite(), false);
    setPendingClassInvite("AB1234");
    assert.equal(hasPendingClassInvite(), false);
    setPendingClassInvite(" ۴۸۲۹۱۵ ");
    assert.equal(hasPendingClassInvite(), true);
    assert.equal(peekPendingClassInvite(), "482915");
    assert.equal(consumePendingClassInvite(), "482915");
    assert.equal(hasPendingClassInvite(), false);
    assert.equal(consumePendingClassInvite(), null);
    assert.deepEqual(readPrintPrefs(), DEFAULT_PRINT_OPTIONS);
  });

  it("enforces the strict line ceilings across all print, brochure, QR, share, and deep-link files", () => {
    const files = [
      "src/lib/deep-link.ts",
      "src/lib/class-invite-store.ts",
      "src/lib/qr-svg.ts",
      "src/components/book/deep-link-gate.tsx",
      "src/components/book/share-deep-link-button.tsx",
      "src/components/book/chapter/chapter-hero.tsx",
      "src/components/book/class/teacher-top-bar.tsx",
      "src/components/book/shell/shell-url-sync.ts",
      "src/components/book/flashcard/print-brochure-helpers.ts",
      "src/components/book/flashcard/print-template-builder.ts",
      "src/components/book/flashcard/print-flashcard-controls.tsx",
      "src/components/book/flashcard/print-flashcard-preview.tsx",
      "src/components/book/flashcard/print-flashcard-sheet.tsx",
      "src/components/book/print-flashcards.tsx",
      "src/components/book/vocabulary-view.tsx",
      "src/components/book/brochure-sheet.tsx",
      "src/components/book/brochure/global-brochure-host.tsx",
      "src/components/book/brochure/brochure-data.ts",
      "src/components/book/brochure/brochure-sections.tsx",
    ];
    for (const rel of files) {
      const content = readFileSync(join(process.cwd(), rel), "utf8");
      const lines = content.split("\n").length;
      assert.ok(lines <= 200, `${rel} has ${lines} lines (exceeds 200)`);
    }
    const gateLines = readFileSync(join(process.cwd(), "src/components/book/deep-link-gate.tsx"), "utf8").split("\n").length;
    assert.ok(gateLines <= 78, `deep-link-gate.tsx has ${gateLines} lines (exceeds 78)`);
    const shareLines = readFileSync(join(process.cwd(), "src/components/book/share-deep-link-button.tsx"), "utf8").split("\n").length;
    assert.ok(shareLines <= 70, `share-deep-link-button.tsx has ${shareLines} lines (exceeds 70)`);
    const qrLines = readFileSync(join(process.cwd(), "src/lib/qr-svg.ts"), "utf8").split("\n").length;
    assert.ok(qrLines <= 175, `qr-svg.ts has ${qrLines} lines (exceeds 175)`);
    const vocabLines = readFileSync(join(process.cwd(), "src/components/book/vocabulary-view.tsx"), "utf8").split("\n").length;
    assert.ok(vocabLines <= 160, `vocabulary-view.tsx has ${vocabLines} lines (exceeds 160)`);
    const heroLines = readFileSync(join(process.cwd(), "src/components/book/chapter/chapter-hero.tsx"), "utf8").split("\n").length;
    assert.ok(heroLines <= 110, `chapter-hero.tsx has ${heroLines} lines (exceeds 110)`);
  });
});
