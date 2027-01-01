"use client";

/**
 * نشانگر غیرمزاحم «پل بین‌پایه‌ای» در بازرس واژه (`WordOverlapBadge` — فاز ۵-۲).
 * نشان می‌دهد این واژه از پایه‌های قبل پیش‌نیاز است، در پایه‌های بالاتر تکرار می‌شود یا کالوکیشن دارد.
 */

import { GitBranch } from "lucide-react";
import { getOverlapSummaryForWord, type BookOverlapMap } from "@/lib/cross-book-overlap";
import { faNum } from "@/lib/utils";

export function WordOverlapBadge({
  word,
  overlapMap,
}: {
  word: string;
  overlapMap?: BookOverlapMap | null;
}) {
  const summary = getOverlapSummaryForWord(overlapMap, word);
  if (!summary) return null;

  const parts: string[] = [];
  if (summary.prereqCount > 0) parts.push(`پیش‌نیاز از ${faNum(summary.prereqCount)} پایهٔ قبل`);
  if (summary.higherCount > 0) parts.push(`تکرار در ${faNum(summary.higherCount)} پایهٔ بالاتر`);
  if (summary.hasCollocation) parts.push("دارای کالوکیشن");
  if (parts.length === 0) parts.push(`مشترک با ${faNum(summary.bookIds.length)} کتاب دیگر`);

  return (
    <div
      className="flex items-start gap-2 rounded-xl border border-primary/25 bg-primary/8 px-3 py-2 text-right"
      title={summary.labels.join(" · ")}
    >
      <GitBranch size={14} className="mt-0.5 shrink-0 text-primary" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-black text-primary">پل بین‌پایه‌ای</p>
        <p className="mt-0.5 text-[11.5px] font-semibold leading-5 text-foreground/90">
          {parts.join(" · ")}
        </p>
      </div>
    </div>
  );
}
