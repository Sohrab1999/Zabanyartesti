"use client";

import { useCallback, useMemo } from "react";
import { Loader2, Search, X } from "lucide-react";
import { CommandDialog, CommandEmpty, CommandInput, CommandList } from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import { useBook } from "@/lib/book-context";
import { requestView } from "@/lib/nav-store";
import { readSrsItems } from "@/lib/srs-store";
import { faNum } from "@/lib/utils";
import type { BookId } from "@/data/books/types";
import { GlobalSearchDictCard } from "./dictionary/global-search-dict-card";
import { openWordInUniversalDictionary } from "./dictionary-view";
import type { SearchHit } from "./global-search-types";
import type { ViewId } from "./shell/nav-config";
import { runPaletteCommand, runSearchHitNavigation } from "./shell/global-search-actions";
import { matchPaletteCommands, type PaletteCommand } from "./shell/global-search-commands";
import { GlobalSearchErrorBanner, LiveCommandPaletteGroup } from "./shell/global-search-command-group";
import { BookSearchResultsList, SearchFilterBar, ZeroQueryCommandPanel } from "./shell/global-search-panels";
import { buildSmartZeroQuerySuggestions } from "./shell/global-search-suggestions";
import { useGlobalSearch } from "./shell/use-global-search";

export function GlobalSearchButton() {
  const { setBook, bookId, meta, data } = useBook();
  const s = useGlobalSearch(bookId);
  const { setOpen, recordSearch, query, dictEntry, results } = s;

  const { commands: matchedCommands } = useMemo(
    () => (s.open ? matchPaletteCommands(s.trimmed, bookId) : { isCommandMode: false, commands: [] }),
    [s.open, s.trimmed, bookId],
  );
  const smartSuggestions = useMemo(() => {
    if (!s.open || s.isCommandMode || s.trimmed.length >= 2) return [];
    return buildSmartZeroQuerySuggestions(readSrsItems(), data?.vocab.all);
  }, [s.open, s.isCommandMode, s.trimmed, data?.vocab.all]);

  const handleOpenUniversalDict = useCallback((word: string) => {
    recordSearch(word);
    setOpen(false);
    if (!bookId) setBook((dictEntry?.bookOccurrences?.[0]?.bookId as BookId | undefined) ?? results[0]?.id ?? "vision-one");
    openWordInUniversalDictionary(word);
  }, [bookId, dictEntry, recordSearch, results, setBook, setOpen]);

  const openHit = useCallback((hit: SearchHit, targetBookId: BookId) => {
    recordSearch(query); setOpen(false); runSearchHitNavigation(hit, targetBookId, bookId, setBook);
  }, [bookId, query, recordSearch, setBook, setOpen]);

  const executeCommand = useCallback((cmd: PaletteCommand) => {
    setOpen(false); runPaletteCommand(cmd, bookId, setBook);
  }, [bookId, setBook, setOpen]);

  const handleNavigateStudio = useCallback((view: ViewId) => {
    setOpen(false); if (!bookId) setBook("vision-one"); requestView(view);
  }, [bookId, setBook, setOpen]);

  const showZeroQuery = !s.loading && !s.searchError && !s.isCommandMode && s.trimmed.length < 2;
  const hasLocalMatches = matchedCommands.length > 0 || s.filtered.books.length > 0;
  const showTopDictCard = Boolean(s.visibleDictEntry) || !hasLocalMatches;
  const totalDisplayed = s.totalHits + matchedCommands.length;
  const footerSummary = s.isCommandMode
    ? `${faNum(matchedCommands.length)} فرمان آماده`
    : s.isNetworkQuery && !s.loading && !s.searchError
      ? `${faNum(totalDisplayed)} نتیجه یافت شد`
      : "کلیک یا Enter برای پرش مستقیم";

  return (
    <>
      <Button
        variant="ghost" size="sm" onClick={() => setOpen(true)}
        aria-label="جست‌وجوی سراسری و دیکشنری جامع هوشمند"
        title="جست‌وجوی سراسری و پالت فرمان (Ctrl+K یا /)"
        className="h-10 w-10 shrink-0 rounded-lg p-0 sm:h-9 sm:w-9 md:w-auto md:gap-2 md:border md:bg-muted/35 md:px-3"
      >
        <Search size={16} />
        <span className="hidden text-xs font-bold text-muted-foreground md:inline">جست‌وجو…</span>
        <kbd className="hidden rounded-md border bg-background px-1.5 py-0.5 font-sans text-[11px] text-muted-foreground md:inline">Ctrl+K</kbd>
      </Button>

      <CommandDialog
        open={s.open} onOpenChange={s.handleOpenChange} shouldFilter={false} showCloseButton={false}
        title="جست‌وجوی سراسری و دیکشنری جامع هوشمند"
        description="جست‌وجوی هم‌زمان واژه، بازی، کتاب و فرمان سریع در ۱۱ کتاب"
      >
        <div className="flex items-center gap-1 border-b px-2">
          <div className="min-w-0 flex-1 [&_[data-slot=command-input-wrapper]]:border-b-0 [&_[data-slot=command-input-wrapper]]:px-1">
            <CommandInput value={s.query} onValueChange={s.setQuery} placeholder="جست‌وجوی واژه، استودیو، بازی، کتاب یا > برای فرمان‌ها…" />
          </div>
          {s.query.length > 0 && (
            <button type="button" onClick={() => s.setQuery("")} aria-label="پاک کردن عبارت جستجو" className="inline-flex h-9 shrink-0 items-center rounded-lg px-2 text-xs font-bold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
              پاک
            </button>
          )}
          <span aria-hidden className="h-4 w-px shrink-0 bg-border" />
          <button type="button" onClick={() => s.handleOpenChange(false)} aria-label="بستن" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
            <X size={16} aria-hidden />
          </button>
        </div>

        {s.isNetworkQuery && !s.loading && !s.searchError && (
          <SearchFilterBar
            hasActiveBook={Boolean(bookId)} activeBookTitle={meta?.gradeLabel} activeBookHitsCount={s.filtered.activeBookHitsCount}
            scopeFilter={s.scopeFilter} onScopeChange={s.setScopeFilter} typeFilter={s.typeFilter} onTypeChange={s.setTypeFilter} typeCounts={s.filtered.typeCounts}
          />
        )}

        <CommandList className="max-h-[55dvh] min-h-48 sm:max-h-[360px] sm:min-h-72">
          {!s.loading && !s.searchError && (s.isCommandMode || s.trimmed.length >= 2) && (
            <LiveCommandPaletteGroup commands={matchedCommands} isCommandMode={s.isCommandMode} onExecute={executeCommand} />
          )}
          {s.loading && s.isNetworkQuery && (
            <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground" role="status" aria-live="polite">
              <Loader2 size={15} className="animate-spin" aria-hidden /> در حال جست‌وجو در دیکشنری جامع و ۱۱ کتاب…
            </div>
          )}
          {!s.loading && s.searchError && <GlobalSearchErrorBanner onRetry={s.retry} />}
          {showZeroQuery && (
            <ZeroQueryCommandPanel recentSearches={s.recentSearches} suggestions={smartSuggestions} onSelectQuery={s.setQuery} onRemoveRecent={s.removeRecent} onClearRecent={s.clearRecent} onNavigateView={handleNavigateStudio} onCloseDialog={() => setOpen(false)} />
          )}
          {!s.loading && !s.searchError && s.isNetworkQuery && (
            <>
              <p className="sr-only" aria-live="polite" aria-atomic="true">
                {totalDisplayed > 0 ? `${faNum(totalDisplayed)} نتیجه برای ${s.trimmed} یافت شد` : `نتیجه‌ای برای ${s.trimmed} یافت نشد`}
              </p>
              {showTopDictCard && <GlobalSearchDictCard query={s.trimmed} entry={s.visibleDictEntry} onOpenInUniversalDict={handleOpenUniversalDict} />}
              <BookSearchResultsList query={s.trimmed} books={s.filtered.books} onSelectHit={openHit} />
              {!showTopDictCard && <GlobalSearchDictCard query={s.trimmed} entry={null} compactFallback onOpenInUniversalDict={handleOpenUniversalDict} />}
            </>
          )}
          {!s.loading && !s.searchError && (s.isCommandMode || s.trimmed.length >= 2) && !hasLocalMatches && !s.visibleDictEntry && (
            <CommandEmpty>{s.isCommandMode ? "فرمانی با این عبارت یافت نشد." : "در کتاب‌ها نتیجه‌ای با این فیلتر یافت نشد — از گزینهٔ دیکشنری هوشمند بالا استفاده کن."}</CommandEmpty>
          )}
        </CommandList>

        <div className="flex items-center justify-between gap-2 border-t px-3 py-2 text-[11px] text-muted-foreground tabular-nums">
          <span className="truncate font-medium">{footerSummary}</span>
          <span className="hidden shrink-0 items-center gap-1.5 sm:flex" aria-hidden>
            <kbd className="rounded border bg-muted px-1.5 py-0.5">&gt;</kbd><span>فرمان‌ها</span>
            <kbd className="rounded border bg-muted px-1.5 py-0.5">↑↓</kbd><span>حرکت</span>
            <kbd className="rounded border bg-muted px-1.5 py-0.5">Enter</kbd><span>باز کردن</span>
          </span>
        </div>
      </CommandDialog>
    </>
  );
}
