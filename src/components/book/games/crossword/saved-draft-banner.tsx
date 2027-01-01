"use client";

import { RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { faNum, fmtTime } from "@/lib/utils";
import { ALL_LESSONS } from "./types";
import type { CrosswordDraft } from "./draft";

interface SavedDraftBannerProps {
  savedDraft: CrosswordDraft;
  resumeFromDraft: () => void;
  onRequestDiscard: () => void;
}

export function SavedDraftBanner({
  savedDraft,
  resumeFromDraft,
  onRequestDiscard,
}: SavedDraftBannerProps) {
  return (
    <div
      role="region"
      aria-label="جدول ناتمام ذخیره‌شده"
      className="space-y-3 rounded-2xl border border-primary/35 bg-primary/8 p-4"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-0.5">
          <p className="text-xs font-black text-primary">جدول ناتمام داری — حروف سر جایشان است!</p>
          <p className="text-xs text-muted-foreground tabular-nums">
            {savedDraft.lesson === ALL_LESSONS ? "کل کتاب" : `درس ${faNum(savedDraft.lesson)}`} ·{" "}
            {faNum(savedDraft.solved.length)} از {faNum(savedDraft.puzzle.placements.length)} واژه حل‌شده ·{" "}
            {faNum(Object.keys(savedDraft.cells).length)} خانه پر · زمان {fmtTime(savedDraft.secs)}
          </p>
        </div>
        <span className="shrink-0 text-xs font-semibold text-primary/80">ذخیرهٔ خودکار</span>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button onClick={resumeFromDraft} className="h-11 min-h-11 flex-1 gap-1.5 px-3.5 text-xs">
          <RotateCcw size={14} />
          ادامهٔ جدول ناتمام
        </Button>
        <Button
          variant="outline"
          onClick={onRequestDiscard}
          className="h-11 min-h-11 gap-1.5 border-destructive/40 px-3.5 text-xs text-destructive hover:bg-destructive/10"
        >
          <Trash2 size={14} />
          شروع جدول تازه
        </Button>
      </div>
    </div>
  );
}
