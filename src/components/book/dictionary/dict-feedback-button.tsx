"use client";

import { useState } from "react";
import { CheckCircle2, Flag, Loader2, Send, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  FEEDBACK_CATEGORIES,
  FEEDBACK_CATEGORY_LABELS,
  type FeedbackCategory,
  type FeedbackSurface,
} from "@/lib/dictionary/feedback-helpers";
import { submitDictionaryFeedback } from "@/lib/dictionary/feedback-client";

interface DictFeedbackButtonProps {
  headword: string;
  currentMeaning?: string;
  bookId?: string | null;
  surface: FeedbackSurface;
  compact?: boolean;
}

/** دکمه و فرم جمع‌وجور «گزارش ترجمه / پیشنهاد معنی بهتر» برای پاپ‌آپ و دیکشنری جامع */
export function DictFeedbackButton({
  headword,
  currentMeaning,
  bookId,
  surface,
  compact = false,
}: DictFeedbackButtonProps) {
  const [openForWord, setOpenForWord] = useState<string | null>(null);
  const [category, setCategory] = useState<FeedbackCategory>("meaning");
  const [suggestedText, setSuggestedText] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedForWord, setSubmittedForWord] = useState<string | null>(null);
  const [queuedNotice, setQueuedNotice] = useState(false);

  const isOpen = openForWord === headword;
  const isSubmitted = submittedForWord === headword;

  const handleToggle = () => {
    setError(null);
    if (isOpen) {
      setOpenForWord(null);
      return;
    }
    setOpenForWord(headword);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = suggestedText.trim();
    if (trimmed.length < 2) {
      setError("لطفاً معنی پیشنهادی یا توضیح کوتاه خطا را بنویس.");
      return;
    }
    setSubmitting(true);
    setError(null);
    const res = await submitDictionaryFeedback({
      headword,
      category,
      currentMeaning,
      suggestedText: trimmed,
      note: note.trim() || undefined,
      bookId,
      surface,
    });
    setSubmitting(false);
    if (!res.ok) {
      setError(res.errorMessage ?? "ثبت گزارش ممکن نشد.");
      return;
    }
    setQueuedNotice(Boolean(res.queued));
    setSubmittedForWord(headword);
    setOpenForWord(null);
    setSuggestedText("");
    setNote("");
  };

  return (
    <div className={cn("w-full", compact ? "pt-0.5" : "pt-1")}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={handleToggle}
          aria-expanded={isOpen}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg font-semibold text-muted-foreground transition-colors hover:text-primary",
            compact ? "min-h-8 px-1.5 text-[11px]" : "min-h-8 px-2 text-xs",
          )}
        >
          <Flag size={compact ? 11.5 : 12.5} className="shrink-0" aria-hidden />
          <span>{compact ? "گزارش ترجمه / پیشنهاد معنی" : "گزارش ترجمه / پیشنهاد معنی بهتر"}</span>
        </button>

        {isSubmitted && !isOpen && (
          <span role="status" className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 size={12} aria-hidden />
            <span>{queuedNotice ? "آفلاین ذخیره شد؛ با اتصال ارسال می‌شود" : "گزارشت ثبت شد — ممنون!"}</span>
          </span>
        )}
      </div>

      {isOpen && (
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="mt-2 space-y-2 rounded-xl border border-border/80 bg-muted/35 p-2.5 text-right"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11.5px] font-black text-foreground">
              اصلاح یا پیشنهاد برای <span dir="ltr" className="font-en text-primary">{headword}</span>
            </span>
            <button
              type="button"
              onClick={() => setOpenForWord(null)}
              aria-label="بستن فرم گزارش"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X size={13} aria-hidden />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {FEEDBACK_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                aria-pressed={category === cat}
                className={cn(
                  "min-h-8 rounded-lg border px-2 py-1 text-[11px] font-bold transition-colors",
                  category === cat
                    ? "border-primary/50 bg-primary/12 text-primary"
                    : "border-border/70 bg-card text-muted-foreground hover:text-foreground",
                )}
              >
                {FEEDBACK_CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={suggestedText}
            onChange={(e) => setSuggestedText(e.target.value)}
            maxLength={280}
            placeholder={
              category === "meaning"
                ? "معنی دقیق‌تر یا طبیعی‌تر پیشنهادی…"
                : category === "pronunciation"
                  ? "تلفظ یا فونتیک صحیح پیشنهادی…"
                  : "توضیح کوتاه خطا یا پیشنهاد اصلاح…"
            }
            className="w-full rounded-lg border border-border/80 bg-background px-2.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
          />

          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={400}
            placeholder="توضیح تکمیلی یا مثال پیشنهادی (اختیاری)"
            className="w-full rounded-lg border border-border/70 bg-background px-2.5 py-1.5 text-[11.5px] text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
          />

          {error && (
            <p role="alert" className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setOpenForWord(null)}
              className="min-h-8 rounded-lg px-2.5 text-[11.5px] font-semibold text-muted-foreground hover:bg-muted"
            >
              انصراف
            </button>
            <button
              type="submit"
              disabled={submitting || suggestedText.trim().length < 2}
              className="inline-flex min-h-8 items-center gap-1.5 rounded-lg bg-primary px-3 text-[11.5px] font-black text-primary-foreground transition-opacity hover:opacity-95 disabled:opacity-50"
            >
              {submitting ? <Loader2 size={12} className="animate-spin" aria-hidden /> : <Send size={12} aria-hidden />}
              <span>ثبت گزارش</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
