"use client";

import { Button } from "@/components/ui/button";
import { cn, faNum } from "@/lib/utils";
import { ALL_LESSON, lessonLabel, type CatKey } from "./engine";

export const DUEL_CAT_OPTIONS: ReadonlyArray<{ key: CatKey; label: string }> = [
  { key: "all", label: "همه موضوعات" },
  { key: "vocabulary", label: "واژگان" },
  { key: "grammar", label: "گرامر" },
];

export interface DuelConfigChipsProps {
  lesson: number;
  onLessonChange: (l: number) => void;
  lessons: readonly number[];
  countFor?: (l: number) => number;
  cat: CatKey;
  onCatChange: (c: CatKey) => void;
  rounds: number;
  onRoundsChange: (r: number) => void;
  roundOptions: readonly number[];
  roundUnit?: string;
  compact?: boolean;
}

export function formatDuelConfigSummary(config: {
  lesson: number;
  category: string;
  rounds: number;
}): string {
  const lLabel = config.lesson === ALL_LESSON ? "همه درس‌ها" : lessonLabel(config.lesson);
  const cLabel =
    config.category === "vocabulary"
      ? "واژگان"
      : config.category === "grammar"
        ? "گرامر"
        : "همه موضوعات";
  return `${lLabel} · ${cLabel} · ${faNum(config.rounds)} سؤال`;
}

export function DuelConfigChips({
  lesson,
  onLessonChange,
  lessons,
  countFor,
  cat,
  onCatChange,
  rounds,
  onRoundsChange,
  roundOptions,
  roundUnit = "سؤال",
  compact = false,
}: DuelConfigChipsProps) {
  const btnCls = compact ? "min-h-10 px-2.5 text-[11px]" : "min-h-11";

  return (
    <div className={cn("space-y-2.5", compact && "space-y-2")}>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="انتخاب درس">
        <Button
          type="button"
          size="sm"
          aria-pressed={lesson === ALL_LESSON}
          variant={lesson === ALL_LESSON ? "default" : "outline"}
          className={btnCls}
          onClick={() => onLessonChange(ALL_LESSON)}
        >
          همه درس‌ها{countFor ? ` (${faNum(countFor(ALL_LESSON))})` : ""}
        </Button>
        {lessons.map((l) => (
          <Button
            key={l}
            type="button"
            size="sm"
            aria-pressed={lesson === l}
            variant={lesson === l ? "default" : "outline"}
            className={btnCls}
            onClick={() => onLessonChange(l)}
          >
            {lessonLabel(l)}
            {countFor ? ` (${faNum(countFor(l))})` : ""}
          </Button>
        ))}
      </div>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label="انتخاب موضوع">
        {DUEL_CAT_OPTIONS.map((c) => (
          <Button
            key={c.key}
            type="button"
            size="sm"
            aria-pressed={cat === c.key}
            variant={cat === c.key ? "default" : "outline"}
            className={btnCls}
            onClick={() => onCatChange(c.key)}
          >
            {c.label}
          </Button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="انتخاب تعداد سؤال">
        <span className="text-[11px] text-muted-foreground">تعداد {roundUnit}:</span>
        {roundOptions.map((r) => (
          <Button
            key={r}
            type="button"
            size="sm"
            aria-pressed={rounds === r}
            variant={rounds === r ? "default" : "outline"}
            className={btnCls}
            onClick={() => onRoundsChange(r)}
          >
            {faNum(r)} {roundUnit}
          </Button>
        ))}
      </div>
    </div>
  );
}
