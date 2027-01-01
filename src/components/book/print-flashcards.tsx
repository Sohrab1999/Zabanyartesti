"use client";

import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Printer, Scissors } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { VocabEntry } from "@/data/types";
import { useBook } from "@/lib/book-context";
import { faNum } from "@/lib/utils";
import {
  buildBatchRanges,
  computePrintJobStats,
  pickPreviewEntry,
  readPrintPrefs,
  savePrintPrefs,
  type PrintFlashcardOptions,
} from "./flashcard/print-brochure-helpers";
import { PrintFlashcardControls } from "./flashcard/print-flashcard-controls";
import { PrintFlashcardPreview } from "./flashcard/print-flashcard-preview";
import { PrintFlashcardSheet } from "./flashcard/print-flashcard-sheet";
import { buildSheets } from "./flashcard/print-template-builder";

export function PrintFlashcards({
  entries,
  onClose,
  scopeLabel,
  bookTitle,
}: {
  entries: VocabEntry[];
  onClose: () => void;
  scopeLabel?: string;
  bookTitle?: string;
}) {
  const { meta } = useBook();
  const [prefs, setPrefs] = useState<PrintFlashcardOptions>(() => readPrintPrefs());
  const [batchIndex, setBatchIndex] = useState(0);

  const updatePrefs = (patch: Partial<PrintFlashcardOptions>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      savePrintPrefs(next);
      return next;
    });
  };

  const batches = useMemo(
    () => buildBatchRanges(entries.length, prefs.maxCardsLimit),
    [entries.length, prefs.maxCardsLimit],
  );
  const safeBatchIndex = batches.length === 0 ? 0 : Math.min(batchIndex, batches.length - 1);
  const activeBatch = batches[safeBatchIndex];

  const batchEntries = useMemo(
    () => (activeBatch ? entries.slice(activeBatch.start, activeBatch.end) : []),
    [entries, activeBatch],
  );
  const stats = useMemo(
    () => computePrintJobStats(batchEntries.length, { mode: prefs.mode, maxCardsLimit: prefs.maxCardsLimit }),
    [batchEntries.length, prefs.mode, prefs.maxCardsLimit],
  );
  const sheets = useMemo(
    () => buildSheets(batchEntries, prefs.mode),
    [batchEntries, prefs.mode],
  );
  const sample = useMemo(() => pickPreviewEntry(batchEntries), [batchEntries]);

  function handlePrint() {
    if (batchEntries.length === 0) {
      toast.error("واژه‌ای برای چاپ در این محدوده وجود ندارد");
      return;
    }
    requestAnimationFrame(() => requestAnimationFrame(() => window.print()));
  }

  return (
    <>
      <Dialog open onOpenChange={(o) => { if (!o) onClose(); }}>
        <DialogContent className="max-h-[90dvh] overflow-x-hidden overflow-y-auto sm:max-w-lg" dir="rtl">
          <DialogHeader className="min-w-0">
            <DialogTitle className="flex items-center gap-2 text-right">
              <Printer size={18} className="text-primary" aria-hidden />
              استودیو چاپ فلش‌کارت
            </DialogTitle>
            <DialogDescription className="text-right text-xs leading-6">
              {faNum(stats.cardCount)} کارت روی {faNum(stats.paperSheets)} برگ A4 (
              {prefs.mode === "duplex" ? "چاپ دورو: رو و پشت آینه‌ای" : "چاپ یک‌رو: واژه و معنی در یک کارت"})
              {scopeLabel ? ` · ${scopeLabel}` : ""}
            </DialogDescription>
          </DialogHeader>

          <PrintFlashcardControls
            mode={prefs.mode}
            onModeChange={(mode) => updatePrefs({ mode })}
            includePhonetic={prefs.includePhonetic}
            onTogglePhonetic={() => updatePrefs({ includePhonetic: !prefs.includePhonetic })}
            includeExample={prefs.includeExample}
            onToggleExample={() => updatePrefs({ includeExample: !prefs.includeExample })}
            maxCardsLimit={prefs.maxCardsLimit}
            onLimitChange={(maxCardsLimit) => {
              updatePrefs({ maxCardsLimit });
              setBatchIndex(0);
            }}
            batches={batches}
            activeBatchIndex={safeBatchIndex}
            onSelectBatch={setBatchIndex}
            totalEntries={entries.length}
          />

          {sample && (
            <PrintFlashcardPreview
              sample={sample}
              mode={prefs.mode}
              includePhonetic={prefs.includePhonetic}
              includeExample={prefs.includeExample}
            />
          )}

          <div className="flex min-w-0 items-start gap-2 rounded-xl border border-teal-500/25 bg-teal-500/8 p-2.5 text-[11px] leading-5 text-muted-foreground">
            <Scissors size={14} className="mt-0.5 shrink-0 text-teal-600" aria-hidden />
            <p>
              {prefs.mode === "duplex"
                ? "برای چاپ دورو، گزینهٔ Flip on long edge و مقیاس ۱۰۰٪ را در پنجرهٔ چاپ انتخاب کنید."
                : "مناسب چاپگرهای یک‌رو: هر ۸ کارت روی یک برگ A4 با خط‌چین برش چاپ می‌شوند."}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button onClick={handlePrint} disabled={batchEntries.length === 0} className="min-h-11 gap-1.5">
              <Printer size={15} aria-hidden /> چاپ / ذخیره PDF
            </Button>
            <Button variant="outline" onClick={onClose} className="min-h-11">
              بستن
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {createPortal(
        <PrintFlashcardSheet
          sheets={sheets}
          mode={prefs.mode}
          includePhonetic={prefs.includePhonetic}
          includeExample={prefs.includeExample}
          bookTitle={bookTitle ?? meta?.title}
          scopeLabel={scopeLabel}
          activeBatch={activeBatch}
          totalBatches={batches.length}
        />,
        document.body,
      )}
    </>
  );
}
