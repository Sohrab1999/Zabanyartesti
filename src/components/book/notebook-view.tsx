"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, CheckSquare, Download, Loader2, Play, Target, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { faNum } from "@/components/book/games/shared";
import type { ViewId } from "./app-header";
import { ErrorAnalysisPanel } from "./ai/error-analysis-panel";
import { LIST_CAP, PRACTICE_CAP } from "./notebook/notebook-types";
import { NotebookHeader, NotebookListItem } from "./notebook/notebook-list-item";
import { NotebookInspectorPane } from "./notebook/notebook-inspector";
import { NotebookPracticeView } from "./notebook/notebook-practice-view";
import { NotebookTabBar, type NotebookTabId } from "./notebook/notebook-tab-bar";
import { SavedSentencesPanel } from "./notebook/saved-sentences-panel";
import { useSavedSentences } from "./texts/saved-sentences-store";
import {
  NotebookFilterBar, extractNotebookLessonOptions, filterAndSortNotebookEntries,
  type NotebookCategoryFilter, type NotebookSortMode,
} from "./notebook/notebook-filter-bar";
import { useNotebook } from "./notebook/use-notebook";

export function NotebookView({ onNavigate }: { onNavigate?: (v: ViewId) => void } = {}) {
  const nb = useNotebook();
  const savedSentences = useSavedSentences();
  const [nbTab, setNbTab] = useState<NotebookTabId>("mistakes");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<NotebookCategoryFilter>("all");
  const [lesson, setLesson] = useState<number | "all">("all");
  const [sort, setSort] = useState<NotebookSortMode>("newest");
  const lessonOptions = useMemo(() => extractNotebookLessonOptions(nb.listed, nb.details), [nb.listed, nb.details]);
  const filteredEntries = useMemo(() => filterAndSortNotebookEntries(nb.listed, nb.details, { query, category, lesson, sort }), [nb.listed, nb.details, query, category, lesson, sort]);
  const tabSwitcher = <NotebookTabBar activeTab={nbTab} mistakesCount={nb.count} savedCount={savedSentences.length} onSelect={setNbTab} />;

  if (nb.session) {
    return (
      <NotebookPracticeView
        session={nb.session} idx={nb.idx} onPickOption={nb.pickOption}
        onNextQuestion={() => nb.setIdx((v) => v + 1)} onRetryRemaining={nb.retryRemaining}
        onBackToNotebook={nb.backToNotebook} onNavigate={onNavigate}
      />
    );
  }

  if (nbTab === "sentences") {
    return (
      <section aria-label="جملات ذخیره‌شده" className="space-y-4">
        <NotebookHeader count={nb.count} />
        {tabSwitcher}
        <SavedSentencesPanel onNavigate={onNavigate} />
      </section>
    );
  }

  if (nb.count === 0) {
    return (
      <section aria-label="دفتر خطاها" className="space-y-4">
        <NotebookHeader count={0} />
        {tabSwitcher}
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
            <span className="text-5xl" aria-hidden>🌱</span>
            <p className="text-[15px] font-black text-primary">دفتر خطاها سبز است!</p>
            <p className="max-w-md text-[13px] leading-7 text-muted-foreground">
              هنوز هیچ اشتباهی ثبت نشده. هر سؤالی را در آزمون‌ها غلط جواب بدهی، این‌جا ثبت می‌شود تا همان‌ها را یک‌به‌یک تمرین کنی.
            </p>
            {onNavigate && (
              <Button onClick={() => onNavigate("quiz")} className="mt-1 min-h-11 gap-2 rounded-xl px-6">
                <Play size={15} aria-hidden /> شروع آزمون تعاملی
              </Button>
            )}
          </CardContent>
        </Card>
      </section>
    );
  }

  const activeEntry = filteredEntries.find((e) => e.id === nb.activeId) ?? filteredEntries[0] ?? nb.listed.find((e) => e.id === nb.activeId) ?? nb.listed[0] ?? null;

  const practicePoolIds = filteredEntries.slice(0, PRACTICE_CAP).map((e) => e.id);
  const allFilteredSelected = nb.selected.size === filteredEntries.length && filteredEntries.length > 0;

  return (
    <section aria-label="دفتر خطاها" className="space-y-4">
      <NotebookHeader count={nb.count} />
      {tabSwitcher}
      <ErrorAnalysisPanel />

      <NotebookFilterBar
        query={query} onQueryChange={setQuery}
        category={category} onCategoryChange={setCategory}
        lesson={lesson} onLessonChange={setLesson}
        sort={sort} onSortChange={setSort}
        lessonOptions={lessonOptions}
        totalCount={nb.listed.length}
        filteredCount={filteredEntries.length}
      />

      <div className="flex flex-wrap items-center gap-2">
        <Button className="min-h-11 flex-1 gap-2 rounded-xl sm:flex-initial sm:px-6" onClick={() => nb.startPractice(practicePoolIds)} disabled={nb.starting || practicePoolIds.length === 0} aria-busy={nb.starting}>
          {nb.starting ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <Target size={16} aria-hidden />}
          همین‌ها را تمرینم کن 🎯
          <span className="text-[11px] font-medium tabular-nums opacity-85">({faNum(practicePoolIds.length)} سؤال)</span>
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={() => (filteredEntries.length === nb.listed.length ? nb.selectAllListed() : allFilteredSelected ? nb.setSelected(new Set()) : nb.setSelected(new Set(filteredEntries.map((e) => e.id))))} className="min-h-11 gap-1.5 rounded-xl px-4 text-xs font-bold">
          <CheckSquare size={15} aria-hidden /> {allFilteredSelected ? "لغو انتخاب همه" : "انتخاب همه"}
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={() => nb.exportCsv(filteredEntries.map((e) => e.id))} disabled={nb.exporting || filteredEntries.length === 0} className="min-h-11 gap-1.5 rounded-xl px-4 text-xs font-bold">
          {nb.exporting ? <Loader2 size={15} className="animate-spin" aria-hidden /> : <Download size={15} aria-hidden />} خروجی CSV
        </Button>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline" className="min-h-11 gap-2 rounded-xl border-destructive/40 px-4 text-destructive hover:bg-destructive/10 hover:text-destructive">
              <Trash2 size={15} aria-hidden /> خالی کردن دفتر
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>دفتر خطاها کامل خالی شود؟</AlertDialogTitle>
              <AlertDialogDescription>هر {faNum(nb.count)} سؤالِ ثبت‌شده پاک می‌شود و این کار برگشت‌پذیر نیست.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>بی‌خیال</AlertDialogCancel>
              <AlertDialogAction onClick={nb.confirmClear} className="bg-destructive text-white hover:bg-destructive/90">بله، خالی کن</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      {nb.selected.size > 0 && (
        <div
          className="fixed inset-x-3 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-30 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-primary/40 bg-card/95 p-3 shadow-xl backdrop-blur-md lg:static lg:inset-auto lg:z-auto lg:justify-start lg:rounded-xl lg:border-primary/30 lg:bg-primary/5 lg:p-2.5 lg:shadow-none"
          role="toolbar" aria-label="اقدام گروهی خطاهای انتخاب‌شده"
        >
          <span className="px-1 text-[12px] font-black tabular-nums text-primary">{faNum(nb.selected.size)} مورد انتخاب‌شده</span>
          <div className="flex flex-wrap items-center gap-1.5">
            <Button size="sm" className="min-h-10 gap-1.5 rounded-xl px-3.5 text-[12px] font-bold" disabled={nb.starting} onClick={() => nb.startPractice(nb.listed.filter((e) => nb.selected.has(e.id)).map((e) => e.id))}>
              <Target size={14} aria-hidden /> تمرین انتخاب‌شده‌ها
            </Button>
            <Button size="sm" variant="outline" className="min-h-10 gap-1.5 rounded-xl border-emerald-500/40 px-3 text-[12px] font-bold text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-300" onClick={nb.resolveSelectedBulk}>
              <CheckCircle2 size={14} aria-hidden /> حل گروهی انتخاب‌شده‌ها
            </Button>
            <Button variant="ghost" size="sm" className="min-h-10 rounded-xl px-3 text-[12px] text-muted-foreground" onClick={() => nb.setSelected(new Set())}>لغو</Button>
          </div>
        </div>
      )}

      {filteredEntries.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-2 p-8 text-center">
            <p className="text-sm font-bold">خطایی با این فیلتر پیدا نشد.</p>
            <Button size="sm" variant="outline" onClick={() => { setQuery(""); setCategory("all"); setLesson("all"); }}>نمایش همهٔ خطاها</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="lg:grid lg:grid-cols-[400px_minmax(0,1fr)] lg:items-start lg:gap-6">
          <div className="space-y-2.5 lg:max-h-[68vh] lg:overflow-y-auto lg:pl-1 lg:pr-0.5" role="list">
            {filteredEntries.map((entry) => (
              <NotebookListItem
                key={entry.id} entry={entry} question={nb.details[entry.id]}
                open={nb.openId === entry.id} isActiveDesktop={activeEntry?.id === entry.id}
                isSelected={nb.selected.has(entry.id)}
                onToggleSelected={() => nb.toggleSelected(entry.id)}
                onToggleOpen={() => nb.setOpenId(nb.openId === entry.id ? null : entry.id)}
                onResolveQuick={() => nb.resolveQuick(entry.id)}
              />
            ))}
          </div>

          <aside className="hidden lg:sticky lg:top-20 lg:block" aria-label="جزئیات سؤال انتخاب‌شده">
            <NotebookInspectorPane
              key={activeEntry?.id ?? "empty"} entry={activeEntry}
              question={activeEntry ? nb.details[activeEntry.id] : undefined}
              starting={nb.starting}
              onStartSinglePractice={(id) => nb.startPractice([id])}
              onResolveQuick={(id) => nb.resolveQuick(id)}
            />
          </aside>
        </div>
      )}

      {nb.count > LIST_CAP && (
        <p className="text-center text-[11px] tabular-nums text-muted-foreground">
          {faNum(nb.count)} خطا ثبت شده — {faNum(LIST_CAP)} موردِ اخیر نمایش داده می‌شود.
        </p>
      )}
    </section>
  );
}
