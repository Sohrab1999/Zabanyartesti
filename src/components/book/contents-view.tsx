"use client";

import { useMemo, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useBook, useBookData } from "@/lib/book-context";
import { useLearnedWords } from "@/lib/learned-store";
import { faNum } from "@/lib/utils";
import {
  ContentsFilterBar, buildChapterDecadeBuckets, buildSyllabusSubtitle, filterChaptersList,
  resolveContentsBucketId, type ChapterStatusFilter,
} from "./contents-filter-bar";
import { computeChapterStepCompletion, useChapterProgress } from "./chapter/chapter-progress";
import { computeChapterUnifiedStatus, resolveChapterCapabilities, type ChapterUnifiedStatus } from "./chapter/chapter-capabilities";
import { ContentsChapterCard } from "./chapter/contents-chapter-card";
import { ContentsHeader } from "./chapter/contents-header";

interface ChapterProgressRow {
  pct: number;
  doneSteps: number;
  totalSteps: number;
  status: ChapterUnifiedStatus;
}

export function ContentsView({ onOpenChapter }: { onOpenChapter: (chapterId: number) => void }) {
  const { bookId } = useBook();
  const data = useBookData();
  const { learned } = useLearnedWords();
  const { state: progressState } = useChapterProgress(bookId);
  const buckets = useMemo(() => buildChapterDecadeBuckets(data.chapters), [data.chapters]);
  const [scopedBookId, setScopedBookId] = useState<string | null>(bookId);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<ChapterStatusFilter>("all");
  const [bucketId, setBucketId] = useState<string>(() => buckets[0]?.id ?? "all");

  if (scopedBookId !== bookId) {
    setScopedBookId(bookId);
    setQuery("");
    setStatus("all");
    setBucketId(buckets[0]?.id ?? "all");
  }

  const sameBook = scopedBookId === bookId;
  const activeQuery = sameBook ? query : "";
  const activeStatus: ChapterStatusFilter = sameBook ? status : "all";
  const activeBucketId = resolveContentsBucketId(sameBook ? bucketId : (buckets[0]?.id ?? "all"), buckets);

  const chapterStepIds = useMemo(() => {
    const map = new Map<number, string[]>();
    for (const ch of data.chapters) map.set(ch.id, resolveChapterCapabilities(bookId, data, ch.id).orderedSteps.map((s) => s.id));
    return map;
  }, [bookId, data]);

  const { progressMap, counts, bookPct, learnedWords, totalWords } = useMemo(() => {
    const map = new Map<number, ChapterProgressRow>();
    let learning = 0, completed = 0;
    for (const ch of data.chapters) {
      const words = data.vocab.ofLesson(ch.id);
      const pct = words.length > 0 ? Math.round((words.filter((w) => learned.has(w.word)).length / words.length) * 100) : 0;
      const { doneCount, totalCount } = computeChapterStepCompletion(ch.id, progressState.completedSteps, chapterStepIds.get(ch.id) ?? []);
      const st = computeChapterUnifiedStatus(pct, doneCount, totalCount);
      map.set(ch.id, { pct, doneSteps: doneCount, totalSteps: totalCount, status: st });
      if (st === "completed") completed++;
      else if (st === "learning") learning++;
    }
    const allTotal = data.vocab.all.length;
    const allLearned = data.vocab.all.filter((w) => learned.has(w.word)).length;
    return {
      progressMap: map,
      counts: { all: data.chapters.length, learning, completed },
      bookPct: allTotal > 0 ? Math.round((allLearned / allTotal) * 100) : 0,
      learnedWords: allLearned,
      totalWords: allTotal,
    };
  }, [chapterStepIds, data.chapters, data.vocab, learned, progressState.completedSteps]);

  const subtitle = useMemo(() => buildSyllabusSubtitle({
    chapterCount: data.chapters.length, hasConversations: data.stats.conversations > 0,
    hasReadings: data.stats.readings > 0, hasGrammar: data.stats.grammarLessons > 0,
  }), [data.chapters.length, data.stats.conversations, data.stats.grammarLessons, data.stats.readings]);

  const resumeChapter = useMemo(() => {
    if (progressState.lastChapterId !== null) {
      const found = data.chapters.find((c) => c.id === progressState.lastChapterId);
      if (found) return found;
    }
    return data.chapters.find((c) => c.id > 0 && progressMap.get(c.id)?.status !== "completed") ?? data.chapters[0] ?? null;
  }, [data.chapters, progressMap, progressState.lastChapterId]);

  const filteredChapters = useMemo(() => filterChaptersList(data.chapters, {
    query: activeQuery, status: activeStatus, bucketId: activeBucketId, buckets,
    getLearnedPct: (id) => progressMap.get(id)?.pct ?? 0,
    getChapterStatus: (id) => progressMap.get(id)?.status ?? "not-started",
  }), [data.chapters, activeQuery, activeStatus, activeBucketId, buckets, progressMap]);

  return (
    <div className="space-y-5">
      <ContentsHeader
        subtitle={subtitle} completedChapters={counts.completed} totalChapters={data.chapters.length}
        learnedWords={learnedWords} totalWords={totalWords} bookPct={bookPct}
        resumeChapter={resumeChapter} isLastVisited={resumeChapter !== null && progressState.lastChapterId === resumeChapter.id}
        onOpenChapter={onOpenChapter}
      />

      <ContentsFilterBar
        query={activeQuery} onQueryChange={setQuery} status={activeStatus} onStatusChange={setStatus}
        bucketId={activeBucketId} onBucketChange={setBucketId} buckets={buckets} counts={counts} filteredCount={filteredChapters.length}
      />

      {filteredChapters.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
            <p className="text-sm font-bold text-foreground">فصلی با این فیلتر یا عبارت جست‌وجو پیدا نشد.</p>
            <Button size="sm" variant="outline" onClick={() => { setQuery(""); setStatus("all"); setBucketId("all"); }}>نمایش همهٔ فصل‌ها</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredChapters.map((ch, idx) => {
            const row = progressMap.get(ch.id) ?? { pct: 0, doneSteps: 0, totalSteps: 0, status: "not-started" as const };
            return (
              <ContentsChapterCard
                key={ch.id} chapter={ch} index={idx} vocabCount={data.vocab.countByLesson[ch.id] ?? 0}
                learnedPct={row.pct} doneSteps={row.doneSteps} totalSteps={row.totalSteps} status={row.status} onOpen={onOpenChapter}
              />
            );
          })}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 rounded-2xl border border-dashed px-4 py-3 text-xs text-muted-foreground tabular-nums">
        <span className="inline-flex items-center gap-1.5"><CheckCircle2 size={13} className="text-primary" aria-hidden /> {faNum(data.stats.words)} واژه</span>
        <span className="inline-flex items-center gap-1.5"><CheckCircle2 size={13} className="text-primary" aria-hidden /> {faNum(data.stats.questions)} تست</span>
        <span className="inline-flex items-center gap-1.5"><CheckCircle2 size={13} className="text-primary" aria-hidden /> {faNum(data.stats.readings)} ریدینگ{data.stats.conversations > 0 ? ` · ${faNum(data.stats.conversations)} مکالمه` : ""}</span>
        <span className="inline-flex items-center gap-1.5"><CheckCircle2 size={13} className="text-primary" aria-hidden /> {faNum(data.stats.dictionary)} مدخل دیکشنری</span>
      </div>
    </div>
  );
}
