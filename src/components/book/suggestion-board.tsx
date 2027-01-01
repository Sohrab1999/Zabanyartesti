"use client";

import { useMemo, useRef, useState } from "react";
import { AlertCircle, Lightbulb, RefreshCw } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { faNum } from "@/components/book/games/shared";
import { MAX_LEN, MIN_LEN } from "@/lib/suggestion-votes-store";
import {
  SUGGESTION_CATEGORY_TAGS,
  SUGGESTION_SORT_TABS,
  applyCategoryTagToDraft,
  computeSuggestionTabCounts,
  filterAndSortSuggestions,
  findSimilarSuggestions,
  type SuggestionCategoryId,
  type SuggestionSortTabId,
} from "./community-feedback-helpers";
import { useSuggestionBoard } from "./feedback/use-suggestion-board";
import { SurveySummaryStrip } from "./feedback/survey-summary-strip";
import { SuggestionComposer } from "./feedback/suggestion-composer";
import { SuggestionListItem } from "./feedback/suggestion-list-item";

export function SuggestionBoard() {
  const votingRef = useRef<Set<string>>(new Set());
  const { status, items, stats, busy, votingIds, myVotes, retry, submitSuggestion, toggleVote } =
    useSuggestionBoard(votingRef);

  const [draft, setDraft] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<SuggestionCategoryId | null>(null);
  const [sortBy, setSortBy] = useState<SuggestionSortTabId>("popular");
  const [filterCategory, setFilterCategory] = useState<SuggestionCategoryId | "all">("all");

  const similarItems = useMemo(() => findSimilarSuggestions(items, draft, 3), [items, draft]);
  const tabCounts = useMemo(() => computeSuggestionTabCounts(items, myVotes), [items, myVotes]);
  const visibleItems = useMemo(
    () => filterAndSortSuggestions(items, myVotes, sortBy, "", filterCategory),
    [items, myVotes, sortBy, filterCategory],
  );

  async function handleSubmit() {
    const cleanBody = draft.trim();
    if (busy) return;
    if (cleanBody.length < MIN_LEN) {
      toast.error(`پیشنهاد باید حداقل ${faNum(MIN_LEN)} نویسه باشد`);
      return;
    }
    const prefix = selectedCategory
      ? SUGGESTION_CATEGORY_TAGS.find((c) => c.id === selectedCategory)?.prefix ?? ""
      : "";
    const payloadText = prefix ? applyCategoryTagToDraft(cleanBody, prefix, MAX_LEN) : cleanBody;
    const res = await submitSuggestion(payloadText);
    if (!res.ok) {
      toast.error(res.errorMessage ?? "الان ثبت نشد — کمی بعد دوباره امتحان کن");
      return;
    }
    setDraft("");
    setSelectedCategory(null);
    toast.success(
      res.queued
        ? "پیشنهادت در صف آفلاین ذخیره شد و با اتصال اینترنت ارسال می‌شود"
        : res.deduplicated
          ? "این ایده قبلاً ثبت شده بود — رأی تو به همان پیشنهاد اضافه شد"
          : "پیشنهادت روی تخته ثبت شد!",
    );
  }

  return (
    <Card id="suggestion-board" className="border-amber-500/25 bg-gradient-to-bl from-amber-500/6 via-card to-card">
      <CardContent className="space-y-4 p-4 sm:p-6">
        <div className="space-y-1">
          <h3 className="flex items-center gap-2 text-base font-bold text-foreground">
            <Lightbulb className="size-4 text-amber-500" aria-hidden />
            تخته پیشنهادها
          </h3>
          <p className="text-xs text-muted-foreground">
            ایده‌ات را بنویس یا به پیشنهادهای محبوب جامعه رأی بده تا در نسخهٔ بعدی کتابخانه ویژن اضافه شوند.
          </p>
        </div>

        <SurveySummaryStrip stats={stats} />

        <SuggestionComposer
          draft={draft}
          selectedCategory={selectedCategory}
          busy={busy}
          similarItems={similarItems}
          myVotes={myVotes}
          votingIds={votingIds}
          onDraftChange={setDraft}
          onCategoryToggle={(id) => setSelectedCategory((prev) => (prev === id ? null : id))}
          onSubmit={() => { void handleSubmit(); }}
          onVoteSimilar={(item) => { void toggleVote(item); }}
        />

        {status === "ready" && items.length > 0 && (
          <div className="flex flex-col gap-2.5 border-t pt-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="مرتب‌سازی پیشنهادها">
              {SUGGESTION_SORT_TABS.map((t) => {
                const active = sortBy === t.id;
                const count = t.id === "popular" ? tabCounts.popular : t.id === "mine" ? tabCounts.mine : null;
                return (
                  <button
                    key={t.id} type="button" role="tab" aria-selected={active} onClick={() => setSortBy(t.id)}
                    className={cn(
                      "min-h-10 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      active ? "bg-amber-500 text-amber-950" : "bg-muted/50 text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {t.label}
                    {count !== null && <span className="mr-1 tabular-nums">({faNum(count)})</span>}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-1.5" aria-label="فیلتر موضوع پیشنهادها">
              <button
                type="button" aria-pressed={filterCategory === "all"} onClick={() => setFilterCategory("all")}
                className={cn(
                  "min-h-10 rounded-lg border px-2.5 text-xs font-semibold transition-colors",
                  filterCategory === "all" ? "border-primary/40 bg-primary/10 text-primary" : "border-border bg-background/70 text-muted-foreground hover:text-foreground",
                )}
              >
                همه
              </button>
              {SUGGESTION_CATEGORY_TAGS.map((cat) => (
                <button
                  key={cat.id} type="button" aria-pressed={filterCategory === cat.id} onClick={() => setFilterCategory(cat.id)}
                  className={cn(
                    "min-h-10 rounded-lg border px-2.5 text-xs font-semibold transition-colors",
                    filterCategory === cat.id ? "border-primary/40 bg-primary/10 text-primary" : "border-border bg-background/70 text-muted-foreground hover:text-foreground",
                  )}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {status === "loading" ? (
          <div className="space-y-2.5" aria-label="در حال بارگذاری پیشنهادها" aria-busy="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex items-center justify-between gap-3 rounded-xl border bg-muted/25 p-3.5 animate-pulse">
                <div className="flex-1 space-y-2"><div className="h-3.5 w-24 rounded bg-muted" /><div className="h-4 w-3/4 rounded bg-muted" /></div>
                <div className="h-11 w-11 shrink-0 rounded-xl bg-muted" />
              </div>
            ))}
          </div>
        ) : status === "error" ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-destructive/40 bg-destructive/5 py-6 text-center">
            <AlertCircle className="size-6 text-destructive" aria-hidden />
            <p className="text-sm font-bold text-foreground">دریافت فهرست پیشنهادها ممکن نشد</p>
            <Button type="button" variant="outline" onClick={retry} className="min-h-10 gap-1.5 rounded-xl text-xs font-bold">
              <RefreshCw size={14} aria-hidden /> تلاش دوباره
            </Button>
          </div>
        ) : visibleItems.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-amber-500/30 bg-amber-500/5 py-7 text-center">
            <Lightbulb className="size-6 text-amber-500" aria-hidden />
            <p className="text-sm font-bold text-foreground">
              {sortBy === "mine" ? "هنوز پیشنهادی ثبت نکردی یا رأی ندادی" : filterCategory !== "all" ? "در این دسته پیشنهادی ثبت نشده است" : "اولین پیشنهاد را تو بنویس"}
            </p>
            <p className="text-xs text-muted-foreground">ایده‌های برتر در به‌روزرسانی بعدی کتابخانه ویژن اجرا می‌شوند.</p>
          </div>
        ) : (
          <ul role="list" className="max-h-96 space-y-2 overflow-y-auto pl-1 pr-0.5" aria-label="فهرست پیشنهادها">
            {visibleItems.map((item) => (
              <SuggestionListItem
                key={item.id}
                item={item}
                voted={myVotes.includes(item.id)}
                voting={votingIds.has(item.id)}
                onToggleVote={(it) => { void toggleVote(it); }}
              />
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
