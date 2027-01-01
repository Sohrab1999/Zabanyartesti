"use client";

import { BookOpenCheck, History, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BookWordSelector } from "./book-word-selector";
import { StoryReaderCard } from "./story-reader-card";
import { MAX_WORDS, useStoryMaker } from "./use-story-maker";

export function StoryPanel() {
  const sm = useStoryMaker();

  return (
    <div className="space-y-4">
      <BookWordSelector
        title="واژه‌های داستان را انتخاب کن"
        titleIcon={<BookOpenCheck size={15} className="text-primary" aria-hidden />}
        lessons={sm.lessons}
        lesson={sm.lesson}
        onLessonChange={sm.setLesson}
        lessonWords={sm.lessonWords}
        allWords={sm.allWords}
        selectedWords={sm.selectedWords}
        onToggleWord={sm.toggleWord}
        onClearWords={sm.clearWords}
        onSmartPick={sm.pickRandomWords}
        smartPickLabel="انتخاب هوشمند ۸ واژه"
        query={sm.wordQuery}
        onQueryChange={sm.setWordQuery}
        maxWords={MAX_WORDS}
        rangeHint="۳ تا ۱۲ · پیشنهاد: ۶ تا ۱۰ واژه"
      />

      <Button
        type="button"
        className="min-h-11 w-full gap-2 rounded-xl"
        onClick={() => void sm.makeStory()}
        disabled={!sm.enoughWords || sm.loading}
        aria-busy={sm.loading}
      >
        {sm.loading ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <BookOpenCheck size={16} aria-hidden />}
        داستان بساز
      </Button>

      {sm.loading && (
        <Card className="border-primary/20 bg-card/60" role="status" aria-label="در حال ساخت داستان">
          <CardContent className="space-y-2.5 p-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-3/5" />
          </CardContent>
        </Card>
      )}

      {sm.error && !sm.loading && (
        <div role="alert" className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs leading-6 text-amber-800 dark:text-amber-200">
          {sm.error}
        </div>
      )}

      {sm.result && !sm.loading && (
        <StoryReaderCard
          result={sm.result}
          targetWords={sm.result.words ?? sm.selectedWords}
          picked={sm.picked}
          onPickAnswer={sm.pickAnswer}
          onNewStory={sm.newStory}
        />
      )}

      {sm.archive.length > 0 && (
        <Card className="border-border/70 bg-card/60">
          <CardContent className="space-y-2.5 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-xs font-black text-foreground">
                <History size={14} className="text-primary" aria-hidden />
                <span>داستان‌های اخیر این کتاب</span>
              </p>
              <button
                type="button"
                onClick={sm.clearArchive}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-muted-foreground hover:bg-muted hover:text-foreground"
                aria-label="پاک‌سازی آرشیو داستان‌ها"
              >
                <Trash2 size={12} aria-hidden />
                پاک‌سازی
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {sm.archive.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  dir="ltr"
                  onClick={() => sm.openArchived(item)}
                  className="max-w-full truncate rounded-lg border bg-card px-2.5 py-1.5 font-en text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                >
                  {item.words.slice(0, 3).join(", ")}
                  {item.words.length > 3 ? ` +${item.words.length - 3}` : ""}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
