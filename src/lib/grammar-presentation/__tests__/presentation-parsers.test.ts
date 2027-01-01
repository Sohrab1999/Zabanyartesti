import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { GRAMMAR_LESSON_LIST as G11_LESSONS } from "@/data/grade-11/grammar";
import { GRAMMAR_LESSON_LIST as V1_LESSONS } from "@/data/vision-one/grammar";
import { GRAMMAR_LESSON_LIST as G12_LESSONS } from "@/data/grade-12/grammar";
import { buildCheatSheetBlocks, chunkGrammarLesson, estimateStudyMinutes } from "../lesson-chunker";
import { classifyFormulaSlotRole, parseGrammarFormula } from "../formula-parser";
import { parseBilingualRichText, parseGrammarExample, parseNoteCallout } from "../rich-text-parser";
import { analyzeGrammarTable } from "../table-layout-analyzer";

const g11_1_1 = G11_LESSONS.find((l) => l.id === "g11-1-1")!;
const g11_3_1 = G11_LESSONS.find((l) => l.id === "g11-3-1")!;
const g11_3_3 = G11_LESSONS.find((l) => l.id === "g11-3-3")!;
const v1_r2 = V1_LESSONS.find((l) => l.id === "r2")!;
const v1_l1_g1 = V1_LESSONS.find((l) => l.id === "l1-g1")!;
const v1_l1_g2 = V1_LESSONS.find((l) => l.id === "l1-g2")!;
const g12_1_1 = G12_LESSONS[0]!;

describe("Phase 1 — Grammar Presentation Pure TS Parsers & Chunker", () => {
  it("chunks long lessons losslessly without artificially splitting short lessons", () => {
    const shortChunked = chunkGrammarLesson(v1_r2);
    assert.equal(shortChunked.shouldChunk, false);
    assert.equal(shortChunked.sections.length, 1);
    assert.equal(shortChunked.sections[0]!.blocks.length, v1_r2.blocks.length);

    for (const lesson of [g11_1_1, g11_3_1, g11_3_3, v1_l1_g1, g12_1_1]) {
      const chunked = chunkGrammarLesson(lesson);
      assert.equal(chunked.shouldChunk, true, `${lesson.id} should split into multiple sections`);
      assert.ok(chunked.sections.length >= 2, `${lesson.id} must have >= 2 sections`);
      assert.ok(chunked.estimatedMinutes >= 1 && chunked.estimatedMinutes <= 18);

      const seenIndices = chunked.sections.flatMap((s) => s.blocks.map((b) => b.blockIndex));
      assert.deepEqual(
        seenIndices,
        lesson.blocks.map((_, i) => i),
        `${lesson.id} chunking must preserve exact order and every block losslessly`,
      );
    }

    const g11Cheat = buildCheatSheetBlocks(g11_3_1);
    assert.ok(g11Cheat.some((b) => b.block.kind === "formula"));
    assert.ok(g11Cheat.some((b) => b.block.kind === "note"));
    assert.ok(g11Cheat.every((b) => b.block.kind !== "examples" || (b.block.items?.length ?? 0) <= 1));
    assert.ok(estimateStudyMinutes(g11_3_3) >= estimateStudyMinutes(v1_r2));
  });

  it("parses bilingual rich text losslessly, classifies trap vs tip notes, and extracts Not: contrasts", () => {
    const sample = "در انگلیسی اسم مفرد قابل شمارش با «معرف» مثل (a, an, the) می‌آید.";
    const segs = parseBilingualRichText(sample);
    assert.equal(segs.map((s) => s.text).join(""), sample);
    assert.ok(segs.some((s) => s.kind === "quote" && s.text === "«معرف»"));
    assert.ok(segs.some((s) => s.kind === "en" && s.text.includes("a, an, the")));

    const snowNote = g11_1_1.blocks.find((b) => b.kind === "note" && b.text?.includes("Not:"))!;
    const parsedTrap = parseNoteCallout(snowNote.title, snowNote.text!);
    assert.equal(parsedTrap.severity, "trap");
    assert.equal(parsedTrap.contrast?.wrongEn, "There are a lot of snow on the street.");
    assert.equal(parsedTrap.contrast?.rightEn, "There is a lot of snow on the street.");

    const modalNote = g11_3_1.blocks.find((b) => b.kind === "note" && b.title?.includes("افعال ناقص"))!;
    const parsedTip = parseNoteCallout(modalNote.title, modalNote.text!);
    assert.equal(parsedTip.severity, "tip");
    assert.equal(parsedTip.contrast, undefined);
  });

  it("extracts contrastive wrong/right examples in both arrow and cross-mark formats", () => {
    const penEx = parseGrammarExample({
      en: "I have pen. → I have a pen.",
      fa: "(غلط) → من یک خودکار دارم.",
    });
    assert.equal(penEx.isContrastive, true);
    assert.equal(penEx.wrongEn, "I have pen.");
    assert.equal(penEx.rightEn, "I have a pen.");
    assert.equal(penEx.translationFa, "من یک خودکار دارم.");

    const condWrong = parseGrammarExample({
      en: "If you will study more, you will learn a lot. ✗ / You will learn a lot if you will study more. ✗",
      fa: "شکل درست: If you study more, you will learn a lot. (بعد از if زمان حال ساده می‌آید)",
    });
    assert.equal(condWrong.isContrastive, true);
    assert.equal(condWrong.rightEn, "If you study more, you will learn a lot.");
    assert.ok(condWrong.wrongEn?.includes("If you will study more"));
    assert.equal(condWrong.noteFa, "بعد از if زمان حال ساده می‌آید");

    const normal = parseGrammarExample({
      en: "Raman is drinking a glass of milk now.",
      fa: "رامان الان در حال نوشیدن یک لیوان شیر است.",
    });
    assert.equal(normal.isContrastive, false);
    assert.equal(normal.rightEn, "Raman is drinking a glass of milk now.");
  });

  it("parses mixed, Persian-dominant, and pipe-annotated formulas into semantic syntax slots", () => {
    const condFormula = parseGrammarFormula("If + زمان حال ساده , زمان آینده ساده (will)");
    assert.equal(condFormula.clauses.length, 1);
    const condSlots = condFormula.clauses[0]!.tokens.filter((t) => t.kind === "slot");
    assert.equal(condSlots[0]?.role, "condition");
    assert.equal(condSlots[1]?.role, "verb");
    assert.equal(condSlots[2]?.role, "auxiliary");

    const willFormula = parseGrammarFormula("فاعل + will + شکل ساده فعل + مفعول + قید زمان");
    const willRoles = willFormula.clauses[0]!.tokens.filter((t) => t.kind === "slot").map((t) => t.role);
    assert.deepEqual(willRoles, ["subject", "auxiliary", "verb", "object", "adverb"]);

    const adjOrder = parseGrammarFormula(
      "جنس ← ملت ← رنگ ← سن ← اندازه ← کیفیت | معرف‌ها (a، the، this) همیشه قبل از همه صفات می‌آیند.",
    );
    assert.equal(adjOrder.clauses.length, 1);
    assert.ok(adjOrder.trailingNoteFa?.includes("معرف‌ها"));
    assert.equal(classifyFormulaSlotRole("Subject"), "subject");
  });

  it("analyzes 4-col paired grids, 2-col adjacent tables, and 3-col standard tables accurately", () => {
    const detTable = g11_1_1.blocks.find((b) => b.kind === "table" && b.headers?.length === 2 && b.rows?.length === 5)!;
    const detAnalyzed = analyzeGrammarTable(detTable.headers!, detTable.rows!);
    assert.equal(detAnalyzed.layout, "compact-two-col");
    assert.deepEqual(detAnalyzed.colDirections, ["rtl", "ltr"]);
    assert.equal(detAnalyzed.rows.length, 5);

    const unitTable = g11_1_1.blocks.find((b) => b.kind === "table" && b.headers?.length === 4 && b.rows?.length === 9)!;
    const unitAnalyzed = analyzeGrammarTable(unitTable.headers!, unitTable.rows!);
    assert.equal(unitAnalyzed.layout, "paired-grid");
    assert.deepEqual(unitAnalyzed.pairHeaders, ["واحد شمارش", "معنی"]);
    assert.equal(unitAnalyzed.pairs.length, 18);
    assert.equal(unitAnalyzed.pairs[0]?.primary, "a kilo of");
    assert.equal(unitAnalyzed.pairs[0]?.primaryDir, "ltr");
    assert.equal(unitAnalyzed.pairs[0]?.secondaryDir, "rtl");

    const pluralTable = v1_l1_g2.blocks.find((b) => b.kind === "table")!;
    const pluralAnalyzed = analyzeGrammarTable(pluralTable.headers!, pluralTable.rows!);
    assert.equal(pluralAnalyzed.layout, "standard");
    assert.equal(pluralAnalyzed.headers.length, 3);
    assert.equal(pluralAnalyzed.colDirections[1], "ltr");
    assert.equal(pluralAnalyzed.colDirections[2], "ltr");
  });

  it("obeys Pure TS isolation (no React/DOM) and strict <= 190 line ceiling across all Phase 1 files", () => {
    const files = [
      "src/lib/grammar-presentation/lesson-chunker.ts",
      "src/lib/grammar-presentation/rich-text-parser.ts",
      "src/lib/grammar-presentation/formula-parser.ts",
      "src/lib/grammar-presentation/table-layout-analyzer.ts",
      "src/lib/grammar-presentation/__tests__/presentation-parsers.test.ts",
    ];
    for (const rel of files) {
      const src = fs.readFileSync(path.join(process.cwd(), rel), "utf8");
      const lines = src.trimEnd().split("\n").length;
      assert.ok(lines <= 190, `${rel} has ${lines} lines (> 190 ceiling)`);
      if (!rel.includes("__tests__")) {
        assert.ok(!/from\s+["']react["']/.test(src), `${rel} must remain Pure TS (no React)`);
        assert.ok(!/\b(window|document)\b/.test(src), `${rel} must remain Pure TS (no DOM)`);
      }
    }
  });
});
