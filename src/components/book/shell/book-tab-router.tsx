"use client";

import { lazy, Suspense, useEffect, useSyncExternalStore } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { BookshelfView } from "@/components/book/bookshelf-view";
import { useBook } from "@/lib/book-context";
import {
  getBookDataError,
  getServerBookDataError,
  retryBookData,
  subscribeBookData,
} from "@/lib/book-data-store";
import type { ViewId } from "./nav-config";

const ViewChunkLoading = () => (
  <section
    data-boot-loading
    className="flex min-h-[55vh] flex-col items-center justify-center gap-4 rounded-3xl border bg-card/60 p-12 text-center"
    role="status"
    aria-live="polite"
    aria-label="در حال بارگذاری بخش"
  >
    <span className="h-8 w-8 animate-spin rounded-full border-[3px] border-muted border-t-primary" aria-hidden />
    <p className="text-sm font-medium text-muted-foreground">در حال باز کردن بخش…</p>
  </section>
);

const HomeView = lazy(() => import("@/components/book/home-view").then((m) => ({ default: m.HomeView })));
const ContentsView = lazy(() => import("@/components/book/contents-view").then((m) => ({ default: m.ContentsView })));
const ChapterView = lazy(() => import("@/components/book/chapter-view").then((m) => ({ default: m.ChapterView })));
const VocabularyView = lazy(() => import("@/components/book/vocabulary-view").then((m) => ({ default: m.VocabularyView })));
const GrammarView = lazy(() => import("@/components/book/grammar-view").then((m) => ({ default: m.GrammarView })));
const QuizView = lazy(() => import("@/components/book/quiz-view").then((m) => ({ default: m.QuizView })));
const GamesHub = lazy(() => import("@/components/book/games/games-hub").then((m) => ({ default: m.GamesHub })));
const TextsView = lazy(() => import("@/components/book/texts-view").then((m) => ({ default: m.TextsView })));
const DictionaryView = lazy(() => import("@/components/book/dictionary-view").then((m) => ({ default: m.DictionaryView })));
const VerbsView = lazy(() => import("@/components/book/verbs-view").then((m) => ({ default: m.VerbsView })));
const FlashcardView = lazy(() => import("@/components/book/flashcard-view").then((m) => ({ default: m.FlashcardView })));
const ReviewView = lazy(() => import("@/components/book/review-view").then((m) => ({ default: m.ReviewView })));
const TutorView = lazy(() => import("@/components/book/tutor-view").then((m) => ({ default: m.TutorView })));
const StatsView = lazy(() => import("@/components/book/stats-view").then((m) => ({ default: m.StatsView })));
const CompareView = lazy(() => import("@/components/book/compare-view").then((m) => ({ default: m.CompareView })));
const RewardsView = lazy(() => import("@/components/book/rewards-view").then((m) => ({ default: m.RewardsView })));
const SpeakingView = lazy(() => import("@/components/book/speaking-view").then((m) => ({ default: m.SpeakingView })));
const ClassView = lazy(() => import("@/components/book/class-view").then((m) => ({ default: m.ClassView })));
const NotebookView = lazy(() => import("@/components/book/notebook-view").then((m) => ({ default: m.NotebookView })));

const emptySubscribe = () => () => {};

export function BookDataLoading() {
  const { meta, bookId } = useBook();
  const error = useSyncExternalStore(
    subscribeBookData,
    () => (bookId ? getBookDataError(bookId) : null),
    getServerBookDataError,
  );

  if (error) {
    return (
      <section
        className="flex min-h-[55vh] flex-col items-center justify-center gap-4 rounded-3xl border border-amber-500/40 bg-amber-500/5 p-8 text-center sm:p-12"
        role="alert"
      >
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-500/15" aria-hidden>
          <AlertTriangle className="h-7 w-7 text-amber-600 dark:text-amber-400" />
        </span>
        <div className="space-y-1.5">
          <p className="text-base font-black text-foreground">بارگذاری {meta?.title ?? "کتاب"} ناموفق بود</p>
          <p className="mx-auto max-w-sm text-[12.5px] leading-6 text-muted-foreground">
            اتصال برقرار نشد یا پاسخی دریافت نشد؛ پیشرفت و داده‌های شما سالم است. اگر مشکل ادامه یافت، چند لحظه بعد دوباره تلاش کنید یا صفحه را دوباره بارگذاری کنید.
          </p>
        </div>
        <div className="mt-1 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => bookId && retryBookData(bookId)}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-[13px] font-black text-primary-foreground shadow-sm transition-all hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <RefreshCw size={15} aria-hidden />
            تلاش دوباره
          </button>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border bg-card px-4 py-2.5 text-[12.5px] font-bold text-foreground/80 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            بارگذاری دوبارهٔ صفحه
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      data-boot-loading
      className="flex min-h-[55vh] flex-col items-center justify-center gap-4 rounded-3xl border bg-card/60 p-12 text-center"
      role="status"
      aria-live="polite"
      aria-label="در حال بارگذاری کتاب"
    >
      <span className="text-5xl animate-bounce" aria-hidden>{meta?.emoji ?? "📗"}</span>
      <div className="h-2.5 w-44 rounded-full bg-muted animate-pulse" aria-hidden />
      <div className="h-2 w-64 rounded-full bg-muted/70 animate-pulse [animation-delay:150ms]" aria-hidden />
      <p className="text-sm font-medium text-muted-foreground">در حال باز کردن {meta?.title ?? "کتاب"}…</p>
      <span className="h-8 w-8 animate-spin rounded-full border-[3px] border-muted border-t-primary" aria-hidden />
    </section>
  );
}

export function BookTabRouter({
  bookId, hasData, showBookViews, effectiveView, chapterId, navigate, openChapter,
}: {
  bookId: string | null;
  hasData: boolean;
  showBookViews: boolean;
  effectiveView: ViewId;
  chapterId: number;
  navigate: (v: ViewId) => void;
  openChapter: (id: number) => void;
}) {
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  useEffect(() => {
    try { sessionStorage.removeItem("visionone:chunk-reload"); } catch { /* noop */ }
  }, [effectiveView]);

  return (
    <div key={`${bookId ?? "shelf"}-${effectiveView}`} className="rise-in">
      {effectiveView === "shelf" && (
        <div data-boot-shelf className="contents">
          <BookshelfView onNavigate={navigate} />
        </div>
      )}
      {!bookId && showBookViews && effectiveView !== "rewards" && (
        <div data-boot-shelf className="contents">
          <BookshelfView onNavigate={navigate} />
        </div>
      )}
      {bookId && !hasData && showBookViews && <BookDataLoading />}
      {mounted && (
        <Suspense fallback={<ViewChunkLoading />}>
          {effectiveView === "compare" && <CompareView />}
          {effectiveView === "home" && hasData && <HomeView onNavigate={navigate} />}
          {effectiveView === "contents" && hasData && <ContentsView onOpenChapter={openChapter} />}
          {effectiveView === "chapter" && hasData && <ChapterView chapterId={chapterId} onNavigate={navigate} onOpenChapter={openChapter} />}
          {effectiveView === "vocab" && hasData && <VocabularyView onNavigate={navigate} />}
          {effectiveView === "grammar" && hasData && <GrammarView />}
          {effectiveView === "quiz" && hasData && <QuizView onNavigate={navigate} />}
          {effectiveView === "games" && hasData && <GamesHub />}
          {effectiveView === "texts" && hasData && <TextsView onNavigate={navigate} />}
          {effectiveView === "speaking" && hasData && <SpeakingView />}
          {effectiveView === "class" && hasData && <ClassView />}
          {effectiveView === "notebook" && hasData && <NotebookView onNavigate={navigate} />}
          {effectiveView === "dict" && hasData && <DictionaryView onNavigate={navigate} />}
          {effectiveView === "verbs" && hasData && <VerbsView />}
          {effectiveView === "flashcards" && hasData && <FlashcardView onNavigate={navigate} />}
          {effectiveView === "review" && hasData && <ReviewView onNavigate={(v) => navigate(v as ViewId)} />}
          {effectiveView === "stats" && hasData && <StatsView onNavigate={navigate} />}
          {effectiveView === "tutor" && hasData && <TutorView onNavigate={navigate} />}
          {effectiveView === "rewards" && <RewardsView />}
        </Suspense>
      )}
    </div>
  );
}
