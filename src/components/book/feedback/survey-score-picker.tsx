"use client";

import { useRef, type KeyboardEvent } from "react";
import { Frown, Laugh, Meh, Smile, Star, type LucideIcon } from "lucide-react";
import { faNum } from "@/components/book/games/shared";
import { cn } from "@/lib/utils";

export interface SurveyScoreOption {
  value: 1 | 2 | 3 | 4 | 5;
  label: string;
  Icon: LucideIcon;
  selectedClass: string;
  idleIconClass: string;
}

export const SURVEY_SCORE_OPTIONS: readonly SurveyScoreOption[] = [
  {
    value: 1,
    label: "ضعیف",
    Icon: Frown,
    selectedClass: "border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300 shadow-sm",
    idleIconClass: "text-rose-500/80",
  },
  {
    value: 2,
    label: "متوسط",
    Icon: Meh,
    selectedClass: "border-orange-500 bg-orange-500/15 text-orange-700 dark:text-orange-300 shadow-sm",
    idleIconClass: "text-orange-500/80",
  },
  {
    value: 3,
    label: "خوب",
    Icon: Smile,
    selectedClass: "border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-300 shadow-sm",
    idleIconClass: "text-amber-500/85",
  },
  {
    value: 4,
    label: "خیلی خوب",
    Icon: Laugh,
    selectedClass: "border-teal-500 bg-teal-500/15 text-teal-800 dark:text-teal-300 shadow-sm",
    idleIconClass: "text-teal-500/85",
  },
  {
    value: 5,
    label: "عالی",
    Icon: Star,
    selectedClass: "border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 shadow-sm",
    idleIconClass: "text-emerald-500/90",
  },
];

interface SurveyScorePickerProps {
  score: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}

export function SurveyScorePicker({ score, onChange, disabled = false }: SurveyScorePickerProps) {
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  function handleKeyDown(index: number, e: KeyboardEvent<HTMLButtonElement>) {
    if (disabled) return;
    let nextIdx: number | null = null;
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      nextIdx = (index + 1) % SURVEY_SCORE_OPTIONS.length;
    } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      nextIdx = (index - 1 + SURVEY_SCORE_OPTIONS.length) % SURVEY_SCORE_OPTIONS.length;
    } else if (e.key === "Home") {
      nextIdx = 0;
    } else if (e.key === "End") {
      nextIdx = SURVEY_SCORE_OPTIONS.length - 1;
    }
    if (nextIdx === null) return;
    e.preventDefault();
    const nextOption = SURVEY_SCORE_OPTIONS[nextIdx];
    onChange(nextOption.value);
    btnRefs.current[nextIdx]?.focus();
  }

  return (
    <div
      role="radiogroup"
      aria-label="امتیاز تجربه از ۱ تا ۵"
      className="grid grid-cols-5 gap-1.5 py-1"
    >
      {SURVEY_SCORE_OPTIONS.map((opt, idx) => {
        const selected = score === opt.value;
        const tabIndex = score === 0 ? (idx === 0 ? 0 : -1) : selected ? 0 : -1;
        const { Icon } = opt;
        return (
          <button
            key={opt.value}
            ref={(el) => { btnRefs.current[idx] = el; }}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={`امتیاز ${faNum(opt.value)} از ۵ — ${opt.label}`}
            tabIndex={tabIndex}
            disabled={disabled}
            onClick={() => onChange(opt.value)}
            onKeyDown={(e) => handleKeyDown(idx, e)}
            className={cn(
              "flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl border px-1 py-2 text-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60",
              selected
                ? opt.selectedClass
                : "border-border bg-muted/35 text-muted-foreground hover:border-amber-500/50 hover:bg-muted/60 hover:text-foreground",
            )}
          >
            <Icon
              size={22}
              aria-hidden
              className={cn(
                selected && opt.value === 5 ? "fill-current" : "",
                selected ? "text-current" : opt.idleIconClass,
              )}
            />
            <span className="whitespace-nowrap text-[11px] font-bold leading-tight">
              {opt.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
