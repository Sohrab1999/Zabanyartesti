"use client";

import { useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { BookmarkCheck, BookmarkPlus, CheckCircle2, Lightbulb, Loader2, Plus, Sparkles, Wand2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { NOTE_MAX_LEN, persistWordNote, useWordNoteRow } from "@/hooks/use-word-notes";
import { formatSavedSentenceNote } from "@/lib/local-word-notes";
import { AI_FALLBACK_LABEL } from "../ai/ai-pipeline";
import { SpeakButton } from "../speak-button";
import { buildSentenceStarters, insertWordIntoSentence } from "./inline-study-helpers";
import { useSentenceCheck } from "./use-sentence-check";

export function SentenceCheckWidget({ bookId, word, pos }: { bookId: string; word: string; pos?: string }) {
  const { status: sessionStatus } = useSession();
  const noteRow = useWordNoteRow(bookId, word);
  const [savingSentence, setSavingSentence] = useState(false);
  const { sentence: activeSentence, setSentence, loading: activeLoading, result: activeResult, checkSentence } =
    useSentenceCheck(bookId, word);
  const starters = useMemo(() => buildSentenceStarters(word, pos), [word, pos]);

  const savePreview = useMemo(
    () => (activeResult?.correctedSentence ? formatSavedSentenceNote(noteRow?.note ?? "", activeResult.correctedSentence, NOTE_MAX_LEN) : null),
    [noteRow?.note, activeResult?.correctedSentence],
  );

  async function saveCorrectedToNote() {
    if (!savePreview || savePreview.alreadySaved || savingSentence) return;
    setSavingSentence(true);
    try {
      await persistWordNote(bookId, word, savePreview.nextNote, noteRow?.id, { guest: sessionStatus !== "authenticated" });
    } finally {
      setSavingSentence(false);
    }
  }

  return (
    <div className="mt-3 space-y-2 rounded-xl border border-primary/25 bg-primary/5 p-3">
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <p className="flex items-center gap-1.5 text-[11.5px] font-black text-primary">
          <Wand2 size={13} aria-hidden />
          تمرین جمله‌سازی هوشمند با «{word}»
        </p>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSentence(insertWordIntoSentence(activeSentence, word, 240))}
            className="inline-flex min-h-10 sm:min-h-8 items-center gap-1 rounded-lg border border-primary/30 bg-card px-2.5 text-[11px] font-black text-primary transition-colors hover:bg-primary/15"
          >
            <Plus size={12} aria-hidden /> درج واژه
          </button>
          {activeResult?.fallback && (
            <span className="rounded-md border border-border/70 bg-card px-2 py-0.5 text-[11px] font-bold text-muted-foreground">
              {AI_FALLBACK_LABEL}
            </span>
          )}
        </div>
      </div>

      {activeSentence.trim().length === 0 && starters.length > 0 && (
        <div className="flex flex-wrap gap-1.5" dir="ltr">
          {starters.map((tpl) => (
            <button
              key={tpl}
              type="button"
              onClick={() => setSentence(tpl)}
              className="font-en flex min-h-10 sm:min-h-8 max-w-full items-center truncate rounded-lg border border-border/70 bg-card px-2.5 text-left text-[11px] font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
            >
              <span className="truncate">{tpl}</span>
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center gap-1.5">
        <Input
          dir="ltr"
          value={activeSentence}
          onChange={(e) => setSentence(e.target.value.slice(0, 240))}
          onKeyDown={(e) => e.key === "Enter" && void checkSentence()}
          placeholder={`Write a sentence with "${word}"...`}
          aria-label="جملهٔ انگلیسی برای بررسی"
          className="font-en h-10 sm:h-9 flex-1 bg-background text-left text-xs"
        />
        <button
          type="button"
          onClick={() => void checkSentence()}
          disabled={activeLoading || activeSentence.trim().length < 3}
          className="flex h-10 sm:h-9 shrink-0 items-center justify-center gap-1 rounded-lg bg-primary px-3 text-[11.5px] font-black text-primary-foreground transition-all hover:opacity-90 disabled:pointer-events-none disabled:opacity-50"
        >
          {activeLoading ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
          بررسی جمله
        </button>
      </div>

      {activeResult && (
        <div aria-live="polite" className="space-y-1.5 rounded-lg border bg-card p-2.5 text-[11.5px] leading-6">
          <span className="flex items-center gap-1 font-black text-primary tabular-nums">
            <CheckCircle2 size={12} aria-hidden />
            امتیاز جمله: {activeResult.score.toLocaleString("fa-IR")} از ۱۰۰
          </span>
          <p className="text-foreground">{activeResult.feedbackFa}</p>
          <div className="flex items-center justify-between gap-2 rounded bg-muted/60 px-2 py-1">
            <p dir="ltr" className="font-en flex-1 text-left text-xs font-semibold text-primary">
              {activeResult.correctedSentence}
            </p>
            <SpeakButton text={activeResult.correctedSentence} size="sm" label="پخش صوتی جمله اصلاح‌شده" />
          </div>
          {savePreview && (
            <button
              type="button"
              onClick={() => void saveCorrectedToNote()}
              disabled={savingSentence || savePreview.alreadySaved}
              data-save-sentence-note={savePreview.alreadySaved ? "saved" : "ready"}
              className="flex min-h-10 sm:min-h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-primary/35 bg-primary/10 px-2.5 text-[11.5px] font-black text-primary transition-colors hover:bg-primary/15 disabled:opacity-75"
            >
              {savingSentence ? <Loader2 size={12} className="animate-spin" /> : savePreview.alreadySaved ? <BookmarkCheck size={13} aria-hidden /> : <BookmarkPlus size={13} aria-hidden />}
              <span>{savePreview.alreadySaved ? "در یادداشت ذخیره شد" : "ذخیرهٔ جمله در یادداشت"}</span>
            </button>
          )}
          <p className="flex items-start gap-1 text-[11px] text-muted-foreground">
            <Lightbulb size={12} className="mt-1 shrink-0 text-amber-500" aria-hidden />
            <span>{activeResult.grammarTipFa}</span>
          </p>
        </div>
      )}
    </div>
  );
}
