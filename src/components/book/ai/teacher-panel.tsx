"use client";

import { GraduationCap, History, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { BookWordSelector } from "./book-word-selector";
import { TeacherOutputCard } from "./teacher-output-card";
import { MAX_WORDS, useTeacherPanel } from "./use-teacher-panel";

export function TeacherPanel() {
  const tp = useTeacherPanel();

  return (
    <div className="space-y-4">
      <Card className="border-primary/20 bg-card/60">
        <CardContent className="space-y-3 p-4">
          <p className="flex items-center gap-1.5 text-[13px] font-black">
            <GraduationCap size={15} className="text-primary" aria-hidden />
            موضوع گرامری را انتخاب کن
          </p>
          <div className="flex max-h-28 flex-wrap gap-1.5 overflow-y-auto pr-1" role="group" aria-label="موضوع‌های گرامری کتاب">
            {tp.grammarTopics.map((topic) => (
              <button
                key={topic}
                type="button"
                onClick={() => tp.pickTopic(topic)}
                aria-pressed={tp.selectedTopic === topic}
                className={cn(
                  "min-h-10 rounded-lg border px-3 py-1.5 text-xs leading-5 transition-colors",
                  tp.selectedTopic === topic
                    ? "border-primary bg-primary/10 font-bold text-primary"
                    : "bg-card text-muted-foreground hover:border-primary/40 hover:text-primary",
                )}
              >
                {topic}
              </button>
            ))}
          </div>
          <Input
            value={tp.customTopic}
            onChange={(e) => tp.setCustomTopic(e.target.value)}
            placeholder="یا موضوع دلخواه بنویس… (مثلاً: فرق will و be going to)"
            className="bg-card text-[12.5px]"
            aria-label="موضوع گرامری دلخواه"
          />
        </CardContent>
      </Card>

      <BookWordSelector
        title="واژه‌های خودت را انتخاب کن"
        lessons={tp.lessons}
        lesson={tp.lesson}
        onLessonChange={tp.setLesson}
        lessonWords={tp.lessonWords}
        allWords={tp.allWords}
        selectedWords={tp.selectedWords}
        onToggleWord={tp.toggleWord}
        onClearWords={() => tp.setSelectedWords([])}
        onSmartPick={tp.pickRandomWords}
        smartPickLabel="انتخاب سریع ۵ واژه"
        query={tp.wordQuery}
        onQueryChange={tp.setWordQuery}
        maxWords={MAX_WORDS}
      />

      <div className="flex items-center justify-center gap-2" role="group" aria-label="سطح پاسخ">
        {(["A2", "B1"] as const).map((lvl) => (
          <button
            key={lvl}
            type="button"
            onClick={() => tp.setLevel(lvl)}
            aria-pressed={tp.level === lvl}
            className={cn(
              "min-h-10 rounded-lg border px-4 text-xs transition-colors",
              tp.level === lvl
                ? "border-primary bg-primary/10 font-bold text-primary"
                : "bg-card text-muted-foreground hover:border-primary/40",
            )}
          >
            {lvl === "A2" ? "ساده (A2)" : "سخت‌تر (B1)"}
          </button>
        ))}
      </div>

      <Button
        type="button"
        className="min-h-11 w-full gap-2 rounded-xl"
        onClick={() => void tp.ask()}
        disabled={!tp.effectiveTopic || tp.selectedWords.length === 0 || tp.loading}
        aria-busy={tp.loading}
      >
        {tp.loading ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <GraduationCap size={16} aria-hidden />}
        توضیح بده
      </Button>

      {tp.loading && (
        <Card className="border-primary/20 bg-card/60" role="status" aria-label="در حال آماده‌سازی درس‌نامه">
          <CardContent className="space-y-2.5 p-4">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
          </CardContent>
        </Card>
      )}

      {tp.error && !tp.loading && (
        <div role="alert" className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs leading-6 text-amber-800 dark:text-amber-200">
          {tp.error}
        </div>
      )}

      {tp.result && !tp.loading && (
        <TeacherOutputCard
          topic={tp.result.topic}
          reply={tp.result.reply}
          cached={tp.result.cached}
          fallback={tp.result.fallback}
          loading={tp.loading}
          onRetry={() => void tp.ask()}
        />
      )}

      {tp.archive.length > 0 && (
        <Card className="border-border/70 bg-card/60">
          <CardContent className="space-y-2.5 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-xs font-black text-foreground">
                <History size={14} className="text-primary" aria-hidden />
                <span>درس‌نامه‌های اخیر این کتاب</span>
              </p>
              <button
                type="button"
                onClick={tp.clearArchive}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-muted-foreground hover:bg-muted hover:text-foreground"
                aria-label="پاک‌سازی آرشیو درس‌نامه‌ها"
              >
                <Trash2 size={12} aria-hidden />
                پاک‌سازی
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {tp.archive.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => tp.openArchived(item)}
                  className="max-w-full truncate rounded-lg border bg-card px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                >
                  {item.topic} · {item.level}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
