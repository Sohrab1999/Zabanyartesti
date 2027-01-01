"use client";

import { BookOpen, Bot, ChevronUp, Gamepad2, Palette, type LucideIcon } from "lucide-react";
import { faNum } from "@/components/book/games/shared";
import type { SuggestionItem } from "@/lib/suggestion-votes-store";
import { cn } from "@/lib/utils";
import {
  formatRelativeFaDate,
  parseSuggestionCategory,
  type SuggestionCategoryId,
} from "../community-feedback-helpers";

const CATEGORY_ICONS: Record<SuggestionCategoryId, LucideIcon> = {
  games: Gamepad2,
  content: BookOpen,
  ai: Bot,
  ux: Palette,
};

interface SuggestionListItemProps {
  item: SuggestionItem;
  voted: boolean;
  voting: boolean;
  onToggleVote: (item: SuggestionItem) => void;
}

export function SuggestionListItem({
  item,
  voted,
  voting,
  onToggleVote,
}: SuggestionListItemProps) {
  const parsed = parseSuggestionCategory(item.text);
  const relDate = formatRelativeFaDate(item.createdAt);
  const CatIcon = parsed.categoryId ? CATEGORY_ICONS[parsed.categoryId] : null;

  const voteAriaLabel = item.isMine
    ? `پیشنهاد خودت — ${faNum(item.votes)} رأی`
    : voted
      ? `برداشتن رأی از این پیشنهاد — ${faNum(item.votes)} رأی`
      : `رأی به این پیشنهاد — ${faNum(item.votes)} رأی`;

  return (
    <li className="flex items-start gap-3 rounded-xl border bg-background/70 p-3.5 transition-colors hover:border-amber-500/40">
      <div className="min-w-0 flex-1 space-y-1.5">
        {(parsed.categoryLabel || item.isMine || relDate) && (
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
            {parsed.categoryLabel && (
              <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 font-semibold text-foreground/85">
                {CatIcon && <CatIcon size={12} aria-hidden />}
                <span>{parsed.categoryLabel}</span>
              </span>
            )}
            {item.isMine && (
              <span className="rounded-md border border-primary/35 bg-primary/10 px-2 py-0.5 font-bold text-primary">
                پیشنهاد من
              </span>
            )}
            {relDate && <span>{relDate}</span>}
          </div>
        )}
        <p className="break-words text-sm leading-6 text-foreground">{parsed.cleanText}</p>
      </div>

      <button
        type="button"
        disabled={voting}
        onClick={() => onToggleVote(item)}
        aria-pressed={voted}
        aria-label={voteAriaLabel}
        title={voted && !item.isMine ? "برای برداشتن رأی دوباره کلیک کن" : undefined}
        className={cn(
          "flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60",
          voted
            ? "border-amber-500 bg-amber-400 text-amber-950 shadow-sm shadow-amber-500/25"
            : "border-border bg-muted/40 text-muted-foreground hover:border-amber-400 hover:bg-amber-500/10 hover:text-amber-700 dark:hover:text-amber-300",
        )}
      >
        <ChevronUp size={15} aria-hidden />
        <span className="text-[11px] font-bold tabular-nums leading-none">
          {faNum(item.votes)}
        </span>
      </button>
    </li>
  );
}
