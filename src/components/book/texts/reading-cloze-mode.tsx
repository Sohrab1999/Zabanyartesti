"use client";

import { useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, Eye, RotateCcw, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { faNum } from "@/lib/class-store";
import type { TextsFontScale } from "./texts-prefs";
import type { PassageVocabResult } from "./passage-vocab";
import type { ReaderThemeTokens } from "./story-media";
import { buildReadingCloze, type ClozeBankItem } from "./reading-cloze-engine";
import { ClozeWordBank } from "./cloze-word-bank";

interface ReadingClozeModeProps {
  paragraphs: readonly { en: string; fa: string }[];
  passageVocab: PassageVocabResult;
  tokens: ReaderThemeTokens;
  fontScale: TextsFontScale;
  onExit: () => void;
}

interface BlankPlacement {
  tokenId: string;
  label: string;
  correct: boolean;
}

export function ReadingClozeMode({ paragraphs, passageVocab, tokens, fontScale, onExit }: ReadingClozeModeProps) {
  const cloze = useMemo(() => buildReadingCloze(paragraphs, passageVocab, 8), [paragraphs, passageVocab]);
  const [placements, setPlacements] = useState<Record<number, BlankPlacement>>({});
  const [activeBlankId, setActiveBlankId] = useState<number | null>(() => cloze.blanks[0]?.blankId ?? null);
  const [selectedTokenId, setSelectedTokenId] = useState<string | null>(null);
  const [revealedAnswers, setRevealedAnswers] = useState(false);

  const usedTokenIds = useMemo(() => {
    const set = new Set<string>();
    for (const p of Object.values(placements)) if (p.correct) set.add(p.tokenId);
    return set;
  }, [placements]);

  let correctCount = 0;
  let wrongCount = 0;
  for (const b of cloze.blanks) {
    const p = placements[b.blankId];
    if (p?.correct) correctCount += 1;
    else if (p) wrongCount += 1;
  }
  const total = cloze.blanks.length;
  const remaining = Math.max(0, total - correctCount);
  const activeBlank = activeBlankId !== null ? cloze.blanks.find((b) => b.blankId === activeBlankId) : undefined;

  const placeTokenInBlank = (blankId: number, item: ClozeBankItem) => {
    const meta = cloze.blanks.find((b) => b.blankId === blankId);
    if (!meta) return;
    const isCorrect = item.normalized === meta.answer.toLowerCase();
    setPlacements((prev) => ({ ...prev, [blankId]: { tokenId: item.tokenId, label: item.label, correct: isCorrect } }));
    setSelectedTokenId(null);
    if (isCorrect) {
      const nextOpen = cloze.blanks.find((b) => b.blankId !== blankId && !placements[b.blankId]?.correct);
      setActiveBlankId(nextOpen?.blankId ?? null);
    } else {
      setActiveBlankId(blankId);
    }
  };

  const handleSelectToken = (item: ClozeBankItem) => {
    if (activeBlankId !== null && !placements[activeBlankId]?.correct) {
      placeTokenInBlank(activeBlankId, item);
      return;
    }
    setSelectedTokenId((prev) => (prev === item.tokenId ? null : item.tokenId));
  };

  const handleSelectBlank = (blankId: number) => {
    if (placements[blankId]?.correct) return;
    if (selectedTokenId) {
      const item = cloze.bank.find((t) => t.tokenId === selectedTokenId);
      if (item) { placeTokenInBlank(blankId, item); return; }
    }
    setActiveBlankId(blankId);
  };

  const retryWrong = () => {
    setRevealedAnswers(false);
    setPlacements((prev) => Object.fromEntries(Object.entries(prev).filter(([, v]) => v.correct)));
    const firstWrong = cloze.blanks.find((b) => placements[b.blankId] && !placements[b.blankId].correct);
    setActiveBlankId(firstWrong?.blankId ?? cloze.blanks.find((b) => !placements[b.blankId]?.correct)?.blankId ?? null);
  };

  const restartAll = () => {
    setPlacements({});
    setSelectedTokenId(null);
    setRevealedAnswers(false);
    setActiveBlankId(cloze.blanks[0]?.blankId ?? null);
  };

  return (
    <div className="space-y-5">
      <div className={cn("flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5", tokens.divider, tokens.subtlePanel)}>
        <div className="flex flex-wrap items-center gap-3 text-[12px] font-bold tabular-nums">
          <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 size={14} aria-hidden /> {faNum(correctCount)} صحیح
          </span>
          <span className="inline-flex items-center gap-1 text-rose-700 dark:text-rose-300">
            <XCircle size={14} aria-hidden /> {faNum(wrongCount)} اشتباه
          </span>
          <span className={tokens.mutedText}>{faNum(remaining)} جای‌خالی باقی‌مانده</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {wrongCount > 0 && (
            <button type="button" onClick={retryWrong} className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-amber-500/50 px-2.5 text-[11.5px] font-bold text-amber-700 hover:bg-amber-500/10 dark:text-amber-300 sm:min-h-8">
              <RotateCcw size={12} aria-hidden /> تکرار اشتباه‌ها
            </button>
          )}
          <button type="button" onClick={() => setRevealedAnswers((v) => !v)} className={cn("inline-flex min-h-9 items-center gap-1 rounded-lg border px-2.5 text-[11.5px] font-bold hover:bg-current/5 sm:min-h-8", tokens.divider, tokens.mutedText)}>
            <Eye size={12} aria-hidden /> {revealedAnswers ? "مخفی کردن پاسخ" : "نمایش پاسخ"}
          </button>
          <button type="button" onClick={onExit} className={cn("inline-flex min-h-9 items-center gap-1 rounded-lg px-3 text-[11.5px] font-bold sm:min-h-8", tokens.activeControl)}>
            <ArrowRight size={13} aria-hidden /> بازگشت به متن کامل
          </button>
        </div>
      </div>

      <ClozeWordBank
        items={cloze.bank} usedTokenIds={usedTokenIds} selectedTokenId={selectedTokenId}
        hasSelectedBlank={activeBlankId !== null && !placements[activeBlankId]?.correct}
        tokens={tokens} onSelectToken={handleSelectToken}
      />

      {activeBlank?.hintFa && (
        <p className={cn("text-[12px] font-semibold", tokens.accentText)}>
          راهنمای جای‌خالی انتخاب‌شده: «{activeBlank.hintFa}»
        </p>
      )}

      {correctCount === total && total > 0 && (
        <div role="status" className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-600/40 bg-emerald-600/10 px-4 py-3 text-[13px] font-black text-emerald-800 dark:text-emerald-200">
          <span>آفرین! هر {faNum(total)} جای‌خالی را درست کامل کردی.</span>
          <button type="button" onClick={restartAll} className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-emerald-600/40 px-3 text-[11.5px] font-bold hover:bg-emerald-600/15">
            <RotateCcw size={12} aria-hidden /> تکرار تمرین
          </button>
        </div>
      )}

      <div className="mx-auto max-w-[65ch] space-y-5">
        {cloze.paragraphs.map((segs, pIdx) => (
          <p key={pIdx} dir="ltr" className={cn("font-serif text-left", tokens.proseText, fontScale === "large" ? "text-[18.5px] leading-[2.15] md:text-[20px]" : "text-[17px] leading-[2.05] md:text-[18px]")}>
            {segs.map((seg, sIdx) => {
              if (seg.kind === "text") return <span key={sIdx}>{seg.value}</span>;
              const p = placements[seg.blankId];
              const isSelected = activeBlankId === seg.blankId && !p?.correct;
              const showLabel = p ? p.label : (revealedAnswers ? seg.answer : "______");
              return (
                <button
                  key={sIdx} type="button" onClick={() => handleSelectBlank(seg.blankId)}
                  aria-label={`جای‌خالی ${faNum(seg.blankId + 1)}`}
                  className={cn(
                    "font-en mx-1 inline-flex min-w-[4.5rem] items-center justify-center rounded-md border-b-2 px-2 py-0.5 text-[0.92em] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
                    p?.correct && "border-emerald-600 bg-emerald-600/15 text-emerald-800 dark:text-emerald-200",
                    p && !p.correct && "border-rose-600 bg-rose-600/15 text-rose-800 dark:text-rose-200",
                    !p && isSelected && "border-primary bg-primary/15 text-primary ring-1 ring-primary/40",
                    !p && !isSelected && cn("border-current/40 bg-current/[0.06]", revealedAnswers ? tokens.accentText : tokens.mutedText),
                  )}
                >
                  {showLabel}
                </button>
              );
            })}
          </p>
        ))}
      </div>
    </div>
  );
}
