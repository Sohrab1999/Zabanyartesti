"use client";

/**
 * پنل تاشوی «مرور خطاها» در صفحهٔ پایان بازی (`ResultScreen` — فاز ۱-۲).
 * مجهز به تصویر بندانگشتی واژه (`VocabIllustration`) و دکمهٔ تلفظ صوتی،
 * با رعایت ۱۰۰٪ تصمیم مالک O4 (عدم نمایش هرگونه برچسب منبع در رابط کاربری).
 */

import { useCallback, useRef, useState } from "react";
import { BookOpenCheck, ChevronDown } from "lucide-react";
import { VocabIllustration } from "@/components/book/atlas/vocab-illustration";
import { SpeakButton } from "@/components/book/speak-button";
import { Button } from "@/components/ui/button";
import { recordSRS } from "@/lib/srs-store";
import { cn } from "@/lib/utils";
import { faNum } from "../shared";
import { buzz } from "./haptics";
import { playSound } from "./sound-engine";

export interface ResultReviewItem {
  /** روی کارت — معمولاً واژهٔ انگلیسی */
  front: string;
  /** پشت کارت — معمولاً معنی فارسی */
  back: string;
}

interface ResultMistakesPanelProps {
  errorCount: number;
  reviewItems?: ResultReviewItem[];
  onReview?: () => void;
  /** تعداد واژه‌هایی که به‌صورت خودکار در پایان دور به صف مرور هوشمند (SRS) اضافه شده‌اند */
  autoSyncedCount?: number;
}

export function ResultMistakesPanel({
  errorCount,
  reviewItems,
  onReview,
  autoSyncedCount = 0,
}: ResultMistakesPanelProps) {
  const [reviewOpen, setReviewOpen] = useState(false);
  const srsRecordedRef = useRef(false);
  const hasItems = Boolean(reviewItems && reviewItems.length > 0);

  const toggleReview = useCallback(() => {
    playSound("click");
    buzz("light");
    if (!srsRecordedRef.current) {
      srsRecordedRef.current = true;
      if (autoSyncedCount === 0) {
        const seen = new Set<string>();
        for (const item of reviewItems ?? []) {
          const key = item.front.trim().toLowerCase();
          if (!key || seen.has(key)) continue;
          seen.add(key);
          try {
            recordSRS(item.front.trim(), false);
          } catch {
            /* ثبت SRS هرگز نمایش مرور را نمی‌شکند */
          }
        }
      }
      onReview?.();
    }
    setReviewOpen((o) => !o);
  }, [autoSyncedCount, onReview, reviewItems]);

  if (errorCount <= 0) return null;

  return (
    <div className="w-full space-y-2">
      {autoSyncedCount > 0 && (
        <p className="text-[11px] font-medium text-emerald-700 tabular-nums dark:text-emerald-400">
          {faNum(autoSyncedCount)} واژهٔ غلط به صف «مرور هوشمند» اضافه شد.
        </p>
      )}
      <Button
        variant="outline"
        onClick={toggleReview}
        aria-expanded={reviewOpen}
        className="h-11 w-full gap-2 border-amber-500/40 text-[13px] text-amber-700 hover:bg-amber-500/10 dark:text-amber-400"
      >
        <BookOpenCheck size={16} aria-hidden />
        مرور فوری {faNum(errorCount)} خطا
        <ChevronDown
          size={14}
          aria-hidden
          className={cn("transition-transform duration-300", reviewOpen && "rotate-180")}
        />
      </Button>

      {reviewOpen && hasItems && reviewItems && (
        <ul className="max-h-72 space-y-2 overflow-y-auto rounded-xl border bg-muted/40 p-2.5 text-right">
          {reviewItems.map((item, i) => (
            <li
              key={`${item.front}-${i}`}
              className="flex items-center justify-between gap-3 rounded-xl border border-border/50 bg-card px-3 py-2 shadow-2xs"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <VocabIllustration word={item.front} meaningFa={item.back} size="xs" />
                <span className="truncate text-[12.5px] font-bold text-foreground">
                  {item.back}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-2" dir="ltr">
                <span className="font-en text-[13.5px] font-black text-primary">
                  {item.front}
                </span>
                <SpeakButton text={item.front} size="sm" />
              </div>
            </li>
          ))}
        </ul>
      )}

      {reviewOpen && !hasItems && (
        <p className="rounded-xl bg-muted/40 p-3 text-[12px] text-muted-foreground">
          لیست خطاها را خود بازی اینجا نشان می‌دهد.
        </p>
      )}
    </div>
  );
}
