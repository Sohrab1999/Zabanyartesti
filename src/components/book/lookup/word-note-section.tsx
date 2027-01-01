"use client";

import {
  AlertTriangle, CheckCircle2, CloudOff, Eraser, Lightbulb,
  Link2, Loader2, LogIn, NotebookPen, Save, Trash2,
} from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { NOTE_MAX_LEN, openProfileLogin, useWordNotes } from "@/hooks/use-word-notes";
import { NOTE_STARTER_CHIPS, appendNoteChip } from "./inline-study-helpers";
import { SentenceCheckWidget } from "./sentence-check-widget";

function renderChipIcon(id: string) {
  if (id === "mnemonic") return <Lightbulb size={12} className="shrink-0 text-amber-500" aria-hidden />;
  if (id === "exam") return <AlertTriangle size={12} className="shrink-0 text-rose-500" aria-hidden />;
  return <Link2 size={12} className="shrink-0 text-primary" aria-hidden />;
}

export function WordNoteSection({
  bookId, word, pos, hideSentenceWidget = false,
}: {
  bookId: string; word: string; pos?: string; hideSentenceWidget?: boolean;
}) {
  const { state, row, value, setDraft, busy, guest, saveNote, removeNote } = useWordNotes(bookId, word);
  const savedText = row?.note ?? "";
  const isSavedAndSynced = Boolean(row) && value.trim() === savedText.trim();
  const hasDirtyDraft = value.trim().length > 0 && value.trim() !== savedText.trim();

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <p className="flex items-center gap-1.5 text-[12px] font-black text-foreground">
            <NotebookPen size={13} className="text-primary" aria-hidden />
            یادداشت من
          </p>
          {isSavedAndSynced && (
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/12 px-1.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 size={11} aria-hidden />
              {guest ? "ذخیرهٔ محلی" : "ذخیره شد"}
            </span>
          )}
        </div>
        <span dir="ltr" className="text-[11px] font-bold text-muted-foreground tabular-nums">
          {value.length.toLocaleString("fa-IR")} / {NOTE_MAX_LEN.toLocaleString("fa-IR")}
        </span>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        {NOTE_STARTER_CHIPS.map((chip) => (
          <button
            key={chip.id}
            type="button"
            onClick={() => setDraft(appendNoteChip(value, chip.prefix, NOTE_MAX_LEN))}
            className="inline-flex min-h-10 sm:min-h-8 items-center gap-1 rounded-lg border border-border/75 bg-muted/40 px-2.5 text-[11px] font-bold text-foreground/85 transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-primary active:scale-95"
          >
            {renderChipIcon(chip.id)}
            <span>{chip.label}</span>
          </button>
        ))}
      </div>

      {state?.status === "loading" && (
        <p className="mt-1.5 flex items-center gap-1 text-[11px] text-muted-foreground">
          <Loader2 size={11} className="animate-spin" />
          در حال همگام‌سازی یادداشت‌ها…
        </p>
      )}

      <Textarea
        value={value}
        onChange={(e) => setDraft(e.target.value.slice(0, NOTE_MAX_LEN))}
        placeholder="نکتهٔ خودت را دربارهٔ این واژه بنویس… (مثلاً ترفند حفظ یا جملهٔ کلیدی)"
        maxLength={NOTE_MAX_LEN}
        aria-label="یادداشت شخصی واژه"
        className="mt-2 min-h-[76px] resize-none bg-muted/30 text-[12px] leading-6"
      />

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => void saveNote()}
          disabled={busy || !value.trim()}
          className="flex min-h-10 sm:min-h-9 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 text-[11.5px] font-black text-primary-foreground shadow-sm transition-all hover:opacity-90 active:scale-95 disabled:pointer-events-none disabled:opacity-55"
        >
          {busy ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
          ذخیره
        </button>
        {hasDirtyDraft && (
          <button
            type="button"
            onClick={() => setDraft(savedText)}
            disabled={busy}
            className="flex min-h-10 sm:min-h-9 items-center justify-center gap-1 rounded-lg border border-border/70 px-3 text-[11px] font-bold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Eraser size={12} aria-hidden />
            پاک‌سازی پیش‌نویس
          </button>
        )}
        {row && (
          <button
            type="button"
            onClick={() => void removeNote()}
            disabled={busy}
            aria-label="حذف یادداشت"
            title="حذف یادداشت"
            className="flex min-h-10 sm:min-h-9 items-center justify-center gap-1.5 rounded-lg border border-destructive/40 px-3 text-[11.5px] font-black text-destructive transition-all hover:bg-destructive/10 active:scale-95 disabled:pointer-events-none disabled:opacity-60"
          >
            <Trash2 size={13} />
            حذف
          </button>
        )}
      </div>

      {guest && (
        <div
          data-guest-sync-notice="true"
          className="mt-2.5 flex items-center justify-between gap-2 rounded-lg border border-dashed border-primary/35 bg-primary/5 px-2.5 py-1.5"
        >
          <p className="flex items-center gap-1.5 text-[11px] font-semibold leading-5 text-muted-foreground">
            <CloudOff size={12} className="shrink-0 text-primary" aria-hidden />
            <span>روی این دستگاه ذخیره می‌شود؛ برای همگام‌سازی ابری وارد شو.</span>
          </p>
          <button
            type="button"
            onClick={openProfileLogin}
            className="inline-flex min-h-10 sm:min-h-8 shrink-0 items-center gap-1 rounded-lg border border-primary/40 bg-card px-2.5 text-[11px] font-black text-primary transition-colors hover:bg-primary/10"
          >
            <LogIn size={11} aria-hidden />
            ورود
          </button>
        </div>
      )}

      {!hideSentenceWidget && <SentenceCheckWidget bookId={bookId} word={word} pos={pos} />}
    </div>
  );
}
