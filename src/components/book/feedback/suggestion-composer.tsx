"use client";

import { BookOpen, Bot, ChevronUp, Gamepad2, Palette, Send, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { faNum } from "@/components/book/games/shared";
import { MAX_LEN, MIN_LEN, type SuggestionItem } from "@/lib/suggestion-votes-store";
import { cn } from "@/lib/utils";
import {
  SUGGESTION_CATEGORY_TAGS,
  parseSuggestionCategory,
  type SuggestionCategoryId,
} from "../community-feedback-helpers";

const CATEGORY_ICONS: Record<SuggestionCategoryId, LucideIcon> = {
  games: Gamepad2,
  content: BookOpen,
  ai: Bot,
  ux: Palette,
};

interface SuggestionComposerProps {
  draft: string;
  selectedCategory: SuggestionCategoryId | null;
  busy: boolean;
  similarItems: readonly SuggestionItem[];
  myVotes: readonly string[];
  votingIds: ReadonlySet<string>;
  onDraftChange: (value: string) => void;
  onCategoryToggle: (id: SuggestionCategoryId) => void;
  onSubmit: () => void;
  onVoteSimilar: (item: SuggestionItem) => void;
}

export function SuggestionComposer({
  draft,
  selectedCategory,
  busy,
  similarItems,
  myVotes,
  votingIds,
  onDraftChange,
  onCategoryToggle,
  onSubmit,
  onVoteSimilar,
}: SuggestionComposerProps) {
  const prefixLen = selectedCategory
    ? (SUGGESTION_CATEGORY_TAGS.find((c) => c.id === selectedCategory)?.prefix.length ?? 0)
    : 0;
  const maxBodyLen = MAX_LEN - prefixLen;
  const canSubmit = !busy && draft.trim().length >= MIN_LEN && draft.length <= maxBodyLen;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-muted-foreground">دستهٔ ایده:</span>
        {SUGGESTION_CATEGORY_TAGS.map((tag) => {
          const active = selectedCategory === tag.id;
          const Icon = CATEGORY_ICONS[tag.id];
          return (
            <button
              key={tag.id}
              type="button"
              aria-pressed={active}
              onClick={() => onCategoryToggle(tag.id)}
              className={cn(
                "inline-flex min-h-10 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active
                  ? "border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-300"
                  : "border-border bg-background/70 text-muted-foreground hover:border-amber-400/60 hover:text-foreground",
              )}
            >
              <Icon size={14} aria-hidden />
              <span>{tag.label}</span>
            </button>
          );
        })}
      </div>

      <form
        className="flex flex-col gap-2 sm:flex-row sm:items-start"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
      >
        <div className="min-w-0 flex-1 space-y-1">
          <Input
            value={draft}
            onChange={(e) => onDraftChange(e.target.value.slice(0, maxBodyLen))}
            maxLength={maxBodyLen}
            placeholder="چه چیزی در کتابخانه ویژن اضافه یا بهتر شود؟ (۳ تا ۱۴۰ نویسه)"
            aria-label="متن پیشنهاد (۳ تا ۱۴۰ نویسه)"
            className="min-h-11 bg-background text-sm"
          />
          <p className="text-left text-xs tabular-nums text-muted-foreground" aria-live="polite">
            {faNum(draft.length)} / {faNum(maxBodyLen)}
          </p>
        </div>
        <Button
          type="submit"
          disabled={!canSubmit}
          className="min-h-11 shrink-0 gap-1.5 rounded-xl bg-amber-600 px-4 text-xs font-bold text-white hover:bg-amber-700 disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100"
        >
          <Send size={14} aria-hidden />
          {busy ? "در حال ارسال…" : "ثبت پیشنهاد"}
        </Button>
      </form>

      {similarItems.length > 0 && (
        <div className="space-y-2 rounded-xl border border-amber-500/35 bg-amber-500/8 p-3">
          <p className="text-xs font-bold text-amber-800 dark:text-amber-300">
            پیشنهاد مشابه پیدا شد — به جای ثبت تکراری، به همین رأی بده:
          </p>
          <div className="space-y-1.5">
            {similarItems.map((item) => {
              const parsed = parseSuggestionCategory(item.text);
              const voted = myVotes.includes(item.id);
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-lg border bg-background/90 px-3 py-2"
                >
                  <p className="min-w-0 flex-1 truncate text-xs font-medium text-foreground">
                    {parsed.cleanText}
                  </p>
                  <button
                    type="button"
                    disabled={votingIds.has(item.id)}
                    onClick={() => onVoteSimilar(item)}
                    className={cn(
                      "inline-flex min-h-10 shrink-0 items-center gap-1 rounded-lg border px-2.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      voted
                        ? "border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                        : "border-amber-500/40 bg-amber-500/12 text-amber-800 hover:bg-amber-500/20 dark:text-amber-300",
                    )}
                  >
                    <ChevronUp size={14} aria-hidden />
                    <span>{voted ? "رأی دادی" : "رأی به همین"}</span>
                    <span className="tabular-nums">({faNum(item.votes)})</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
