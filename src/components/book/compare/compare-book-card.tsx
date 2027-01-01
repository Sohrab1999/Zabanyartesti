"use client";

import { BookMarked, BookOpen, MessageSquareText } from "lucide-react";
import { cn, faNum } from "@/lib/utils";
import type { BookMetaRow, BookRow, CompareBookIconKey } from "./compare-types";

export function CompareBookIcon({
  iconKey,
  size = 16,
}: {
  iconKey: CompareBookIconKey;
  size?: number;
}) {
  if (iconKey === "collocations") return <MessageSquareText size={size} aria-hidden />;
  if (iconKey === "story") return <BookMarked size={size} aria-hidden />;
  return <BookOpen size={size} aria-hidden />;
}

export interface CompareBookCardProps {
  meta: BookMetaRow;
  row: BookRow | null;
  isCurrent: boolean;
  onSelect: () => void;
}

export function CompareBookCard({
  meta,
  row,
  isCurrent,
  onSelect,
}: CompareBookCardProps) {
  const acc = row?.accuracy ?? null;
  const best = row?.best ?? null;
  const attempts = row?.attempts ?? 0;

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-current={isCurrent ? "true" : undefined}
      className={cn(
        "group flex w-full flex-col rounded-xl border bg-card p-4 text-right transition-colors hover:border-primary/50 hover:bg-card/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1",
        isCurrent && "border-primary/70 ring-1 ring-primary/40",
      )}
    >
      <div className="flex w-full items-start justify-between gap-2">
        <span
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
            meta.soft,
            meta.text,
          )}
        >
          <CompareBookIcon iconKey={meta.iconKey} size={17} />
        </span>
        {attempts > 0 && (
          <span
            className={cn(
              "rounded-md px-2 py-0.5 text-[11px] font-semibold tabular-nums",
              meta.soft,
              meta.text,
            )}
          >
            {faNum(attempts)} آزمون
          </span>
        )}
      </div>
      <p className="mt-2.5 w-full truncate text-[13px] font-bold text-foreground">
        {meta.gradeLabel}
      </p>
      <p className="mt-1 text-[11px] leading-4 tabular-nums text-muted-foreground">
        دقت: {acc != null ? `${faNum(acc)}٪` : "—"}
      </p>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-sm bg-muted">
        <div
          className={cn("h-full rounded-sm transition-all duration-300", meta.bar)}
          style={{ width: `${acc ?? 0}%` }}
        />
      </div>
      <p className="mt-1.5 text-[11px] tabular-nums text-muted-foreground">
        بهترین (۹۰ روز): {best != null ? `${faNum(best)}٪` : "—"}
      </p>
    </button>
  );
}
