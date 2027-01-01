"use client";

import type { VocabEntry } from "@/data/types";
import { useOptionalBookData } from "@/lib/book-context";
import { resolveAnyExampleFa } from "@/lib/dictionary/example-translation-resolver";
import { faNum } from "@/lib/utils";
import type { PrintBatchRange, PrintLayoutMode } from "./print-brochure-helpers";
import { CARDS_PER_PAGE, FLASHCARD_PRINT_CSS, lessonChip } from "./print-template-builder";

interface PrintFlashcardSheetProps {
  sheets: readonly (readonly (VocabEntry | undefined)[])[];
  mode: PrintLayoutMode;
  includePhonetic: boolean;
  includeExample: boolean;
  bookTitle?: string;
  scopeLabel?: string;
  activeBatch?: PrintBatchRange;
  totalBatches: number;
}

function FrontCard({ e, includePhonetic }: { e: VocabEntry; includePhonetic: boolean }) {
  return (
    <div className="print-card">
      <span className="chip">{lessonChip(e)}</span>
      <p className="word">{e.word}</p>
      {includePhonetic && e.phonetic && <p className="phonetic">{e.phonetic}</p>}
      <span className="divider" />
    </div>
  );
}

function BackCard({ e, includeExample, exampleFa }: { e: VocabEntry; includeExample: boolean; exampleFa?: string }) {
  return (
    <div className="print-card">
      <p className="back-word">{e.word}</p>
      <p className="meaning">{e.meaning}</p>
      {includeExample && e.example && <p className="example">{e.example}</p>}
      {includeExample && exampleFa && <p className="example-fa">{exampleFa}</p>}
    </div>
  );
}

function SingleCard({
  e,
  includePhonetic,
  includeExample,
  exampleFa,
}: {
  e: VocabEntry;
  includePhonetic: boolean;
  includeExample: boolean;
  exampleFa?: string;
}) {
  return (
    <div className="print-card">
      <span className="chip">{lessonChip(e)}</span>
      <p className="word">{e.word}</p>
      {includePhonetic && e.phonetic && <p className="phonetic">{e.phonetic}</p>}
      <span className="divider" />
      <p className="meaning">{e.meaning}</p>
      {includeExample && e.example && <p className="example">{e.example}</p>}
      {includeExample && exampleFa && <p className="example-fa">{exampleFa}</p>}
    </div>
  );
}

export function PrintFlashcardSheet({
  sheets,
  mode,
  includePhonetic,
  includeExample,
  bookTitle,
  scopeLabel,
  activeBatch,
  totalBatches,
}: PrintFlashcardSheetProps) {
  const bookData = useOptionalBookData();
  const titleParts = [bookTitle || "کتابخانه ویژن", scopeLabel].filter(Boolean);
  if (totalBatches > 1 && activeBatch) {
    titleParts.push(
      `بسته ${faNum(activeBatch.index + 1)} (${faNum(activeBatch.start + 1)} تا ${faNum(activeBatch.end)})`,
    );
  }
  const leftLabel = titleParts.join(" · ");

  return (
    <div className="print-sheet" aria-hidden="true" dir="rtl" lang="fa">
      <style dangerouslySetInnerHTML={{ __html: FLASHCARD_PRINT_CSS }} />
      {sheets.map((cards, i) => {
        const sideLabel =
          mode === "single" ? "برگه مطالعه یک‌رو" : i % 2 === 0 ? "روی برگه (واژه)" : "پشت برگه (آینه‌ای)";
        return (
          <div key={`page-${i}`} className="print-page">
            <div className="print-page-head">
              <span>{leftLabel}</span>
              <span>
                صفحه {faNum(i + 1)} از {faNum(sheets.length)} · {sideLabel}
              </span>
            </div>
            <div className="print-grid">
              {Array.from({ length: CARDS_PER_PAGE }).map((_, cell) => {
                const e = cards[cell];
                if (!e) return <div key={`cell-${cell}`} />;
                const exampleFa = includeExample && e.example ? resolveAnyExampleFa(e.example, bookData) : undefined;
                if (mode === "single") {
                  return (
                    <SingleCard
                      key={`cell-${cell}`}
                      e={e}
                      includePhonetic={includePhonetic}
                      includeExample={includeExample}
                      exampleFa={exampleFa}
                    />
                  );
                }
                return i % 2 === 0 ? (
                  <FrontCard key={`cell-${cell}`} e={e} includePhonetic={includePhonetic} />
                ) : (
                  <BackCard key={`cell-${cell}`} e={e} includeExample={includeExample} exampleFa={exampleFa} />
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
