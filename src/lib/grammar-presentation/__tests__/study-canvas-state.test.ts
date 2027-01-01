import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import {
  DEFAULT_GRAMMAR_PREFS,
  normalizeGrammarPrefs,
  normalizeGrammarStudioState,
} from "@/components/book/grammar/grammar-state-model";

describe("Phase 3 — Study Canvas state preference & architectural guard", () => {
  it("defaults studyViewMode to guided for legacy payloads and validates all 3 modes", () => {
    assert.equal(DEFAULT_GRAMMAR_PREFS.studyViewMode, "guided");
    assert.equal(normalizeGrammarPrefs(null).studyViewMode, "guided");
    assert.equal(normalizeGrammarPrefs({ hideExampleTranslations: true }).studyViewMode, "guided");
    assert.equal(normalizeGrammarPrefs({ studyViewMode: "unknown-mode" }).studyViewMode, "guided");

    assert.equal(normalizeGrammarPrefs({ studyViewMode: "guided" }).studyViewMode, "guided");
    assert.equal(normalizeGrammarPrefs({ studyViewMode: "full" }).studyViewMode, "full");
    assert.equal(normalizeGrammarPrefs({ studyViewMode: "cheatsheet" }).studyViewMode, "cheatsheet");
  });

  it("preserves all legacy localStorage buckets alongside studyViewMode in normalizeGrammarStudioState", () => {
    const legacyState = normalizeGrammarStudioState({
      completedLessonIds: ["g11-1-1"],
      hideExampleTranslations: true,
      completedByBook: { "grade-11": ["g11-1-1"] },
      lastLessonByBook: { "grade-11": "g11-3-1" },
      masteredVerbs: ["go"],
      weakVerbs: ["eat"],
      practiceProgressByBook: {
        "grade-11": {
          "g11-1-1": {
            passed: true,
            passedAt: 1700000000000,
            correctCount: 8,
            formatsPassed: ["mcq", "fill-blank"],
            specialCasePassed: true,
            lastErrorCodes: [],
          },
        },
      },
    });

    assert.equal(legacyState.studyViewMode, "guided");
    assert.deepEqual(legacyState.completedByBook, { "grade-11": ["g11-1-1"] });
    assert.deepEqual(legacyState.lastLessonByBook, { "grade-11": "g11-3-1" });
    assert.equal(legacyState.practiceProgressByBook["grade-11"]?.["g11-1-1"]?.passed, true);

    const updated = normalizeGrammarStudioState({ ...legacyState, studyViewMode: "cheatsheet" });
    assert.equal(updated.studyViewMode, "cheatsheet");
    assert.equal(updated.hideExampleTranslations, true);
    assert.deepEqual(updated.completedByBook, { "grade-11": ["g11-1-1"] });
  });

  it("enforces strict <= 195 line ceiling and clean Study Canvas anchor contracts", () => {
    const studyFiles = [
      "src/components/book/grammar/study/grammar-lesson-header.tsx",
      "src/components/book/grammar/study/grammar-study-mode-bar.tsx",
      "src/components/book/grammar/study/grammar-chunk-stepper.tsx",
      "src/components/book/grammar/study/grammar-topic-footer.tsx",
      "src/components/book/grammar/study/grammar-study-canvas.tsx",
    ];
    for (const rel of studyFiles) {
      const src = fs.readFileSync(path.join(process.cwd(), rel), "utf8");
      const lines = src.trimEnd().split("\n").length;
      assert.ok(lines <= 195, `${rel} has ${lines} lines (> 195 ceiling)`);
      assert.doesNotMatch(src, /border-[lr]-4/, `${rel} must not use thick left/right accent borders`);
    }

    const canvasSrc = fs.readFileSync(
      path.join(process.cwd(), "src/components/book/grammar/study/grammar-study-canvas.tsx"),
      "utf8",
    );
    assert.match(canvasSrc, /id=\{omitAnchorId \? undefined : `grammar-\$\{lesson\.id\}`\}/);
    assert.match(canvasSrc, /id=\{`grammar-practice-\$\{lesson\.id\}`\}/);
  });
});
