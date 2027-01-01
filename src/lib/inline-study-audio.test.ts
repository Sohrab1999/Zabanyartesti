import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  NOTE_STARTER_CHIPS,
  appendNoteChip,
  buildSentenceStarters,
  formatSpeedLabelFa,
  insertWordIntoSentence,
} from "@/components/book/lookup/inline-study-helpers";

describe("Pronunciation Audio, Inline Notes & Sentence Coach, and Vocab Lightbox Studio Upgrade", () => {
  it("appends quick note starter chips without duplication and enforces max length", () => {
    assert.equal(NOTE_STARTER_CHIPS.length, 3);

    const first = appendNoteChip("", NOTE_STARTER_CHIPS[0]!.prefix, 500);
    assert.equal(first, "ترفند حفظ: ");

    // Adding the same chip again should not duplicate it
    const deduped = appendNoteChip(first, NOTE_STARTER_CHIPS[0]!.prefix, 500);
    assert.equal(deduped, first);

    // Adding a second distinct chip appends on a new line
    const second = appendNoteChip(`${first}کلمه کلیدی`, NOTE_STARTER_CHIPS[1]!.prefix, 500);
    assert.ok(second.includes("\nنکته امتحانی: "));

    // Respects maxLen clipping
    const clipped = appendNoteChip("abc", NOTE_STARTER_CHIPS[2]!.prefix, 8);
    assert.equal(clipped.length, 8);
  });

  it("builds 3 English sentence starters and inserts words with clean spacing", () => {
    const starters = buildSentenceStarters("endangered (adj.)");
    assert.equal(starters.length, 3);
    assert.ok(starters[0]!.includes("endangered"));
    assert.equal(starters[0]!.includes("(adj.)"), false);

    assert.equal(insertWordIntoSentence("", "wildlife (n.)"), "wildlife ");
    assert.equal(insertWordIntoSentence("We must protect", "wildlife (n.)"), "We must protect wildlife ");
    assert.equal(insertWordIntoSentence("Protect   ", "nature"), "Protect nature ");
  });

  it("formats numeric playback speeds into readable Persian labels", () => {
    assert.equal(formatSpeedLabelFa(0.75), "۰٫۷۵×");
    assert.equal(formatSpeedLabelFa(0.9), "۰٫۹×");
    assert.equal(formatSpeedLabelFa(1), "۱×");
    assert.equal(formatSpeedLabelFa(1.2), "۱٫۲×");
    assert.equal(formatSpeedLabelFa(0), "۱×");
  });

  it("enforces O4 compliance and strict 200-line ceiling across all inline study & audio files", () => {
    const files = [
      "src/components/book/lookup/inline-study-helpers.ts",
      "src/components/book/speak-button.tsx",
      "src/components/book/lookup/lookup-popover-header.tsx",
      "src/components/book/lookup/word-note-section.tsx",
      "src/components/book/lookup/sentence-check-widget.tsx",
      "src/components/book/atlas/vocab-lightbox.tsx",
    ];

    for (const rel of files) {
      const content = readFileSync(join(process.cwd(), rel), "utf8");
      const lines = content.split("\n").length;
      assert.ok(lines <= 200, `${rel} has ${lines} lines (exceeds 200)`);
      assert.equal(
        /Word Atlas|CC BY 4\.0|designfuchen/i.test(content),
        false,
        `${rel} must remain O4 compliant`,
      );
    }
  });
});
