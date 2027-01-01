"use client";

import { useState } from "react";
import { ArrowDownAZ, Award, Captions, ChevronDown, Eye, EyeOff, Filter, Image as ImageIcon, RotateCcw, SearchCheck, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { DICT_CEFR_OPTIONS, DICT_STUDY_OPTIONS, type DictCefrFilter, type DictStudyFilter } from "@/lib/dictionary/dictionary-filters";
import type { WordListFolder } from "@/lib/dictionary/word-lists-store";
import { DICT_POS_OPTIONS, type DictPosCategory, type DictSortMode } from "./dictionary-helpers";

interface BookDictFilterBarProps {
  lessons: number[]; activeLesson: number | "all"; activePos: DictPosCategory; activeCefr: DictCefrFilter;
  activeStudy: DictStudyFilter; wordLists?: readonly WordListFolder[]; activeWordList?: string;
  bilingualOnly: boolean; examFreqOnly?: boolean; activeSort: DictSortMode;
  showImages: boolean; showExampleFa?: boolean; recallBlur?: boolean; filteredCount?: number; totalCount?: number;
  onChangeLesson: (next: number | "all") => void; onChangePos: (next: DictPosCategory) => void;
  onChangeCefr: (next: DictCefrFilter) => void; onChangeStudy: (next: DictStudyFilter) => void;
  onChangeWordList?: (next: string) => void; onToggleBilingual: () => void; onToggleExamFreq?: () => void;
  onToggleImages: () => void; onToggleExampleFa?: () => void; onToggleRecallBlur?: () => void;
  onToggleSort: () => void; onResetFilters: () => void;
}

const SELECT_CLS = "min-h-10 rounded-md border bg-background px-2 text-xs font-bold text-foreground focus:border-primary focus:outline-none sm:min-h-8";
const TOGGLE_CLS = "inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-md border px-2.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:min-h-8";

/** نوار کنترل دیکشنری کتاب: در موبایل نوار فشرده + کشوی تاشو و در دسکتاپ دسترسی یک‌کلیکی فیلترها و نمایش */
export function BookDictFilterBar({
  lessons, activeLesson, activePos, activeCefr, activeStudy, wordLists, activeWordList = "all", bilingualOnly, examFreqOnly = false, activeSort, showImages,
  showExampleFa = true, recallBlur = false, filteredCount, totalCount,
  onChangeLesson, onChangePos, onChangeCefr, onChangeStudy, onChangeWordList, onToggleBilingual, onToggleExamFreq, onToggleImages,
  onToggleExampleFa, onToggleRecallBlur, onToggleSort, onResetFilters,
}: BookDictFilterBarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const activeFilterCount =
    Number(activeLesson !== "all") + Number(activePos !== "all") + Number(activeCefr !== "all") +
    Number(activeStudy !== "all") + Number(activeWordList !== "all") + Number(bilingualOnly) + Number(examFreqOnly);
  const hasActiveFilter = activeFilterCount > 0;

  return (
    <div className="space-y-2 rounded-xl border bg-card/60 p-2.5 text-xs">
      {/* نوار فشردهٔ موبایل (< sm): جلوگیری از اشغال صفحه با ۱۴+ کنترل باز */}
      <div className="flex items-center gap-1.5 sm:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-expanded={mobileOpen}
          aria-controls="book-dict-filter-drawer"
          className={cn(
            "inline-flex min-h-10 flex-1 items-center justify-between gap-2 rounded-md border px-3 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
            hasActiveFilter || mobileOpen
              ? "border-primary/45 bg-primary/10 text-primary"
              : "bg-background text-foreground hover:bg-muted/60",
          )}
        >
          <span className="inline-flex items-center gap-1.5">
            <SlidersHorizontal size={14} aria-hidden />
            <span>فیلترها و نمایش</span>
            {activeFilterCount > 0 && (
              <span className="text-[11px] font-black tabular-nums">({activeFilterCount.toLocaleString("fa-IR")})</span>
            )}
          </span>
          <ChevronDown size={14} className={cn("transition-transform duration-150", mobileOpen && "rotate-180")} aria-hidden />
        </button>

        <button
          type="button" onClick={onToggleSort} aria-label="تغییر ترتیب مرتب‌سازی"
          className="inline-flex min-h-10 shrink-0 items-center gap-1 whitespace-nowrap rounded-md border bg-background px-2.5 text-xs font-bold text-foreground transition-colors hover:border-primary/40"
        >
          <ArrowDownAZ size={14} className="text-primary" aria-hidden />
          <span>{activeSort === "lesson" ? "درس" : "A→Z"}</span>
        </button>

        {hasActiveFilter && (
          <button
            type="button" onClick={onResetFilters} aria-label="حذف فیلترها"
            className="inline-flex min-h-10 min-w-10 shrink-0 items-center justify-center rounded-md border border-border/75 bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <RotateCcw size={14} aria-hidden />
          </button>
        )}
      </div>

      {/* کشوی تاشوی موبایل + نوار کامل همیشه‌باز دسکتاپ (sm+) */}
      <div
        id="book-dict-filter-drawer"
        className={cn(mobileOpen ? "space-y-2.5 border-t border-border/50 pt-2.5" : "hidden", "sm:block sm:space-y-2 sm:border-t-0 sm:pt-0")}
      >
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 pl-1 text-[11px] font-bold text-muted-foreground">
            <Filter size={12} className="text-primary" aria-hidden />
            <span>فیلترها:</span>
          </span>
          {lessons.length > 1 && (
            <select value={activeLesson === "all" ? "all" : String(activeLesson)} onChange={(e) => onChangeLesson(e.target.value === "all" ? "all" : Number(e.target.value))} aria-label="فیلتر درس دیکشنری" className={cn(SELECT_CLS, "tabular-nums")}>
              <option value="all">همه درس‌ها ({lessons.length.toLocaleString("fa-IR")})</option>
              {lessons.map((l) => <option key={l} value={l}>درس {l.toLocaleString("fa-IR")}</option>)}
            </select>
          )}
          {DICT_POS_OPTIONS.map((opt) => (
            <button
              key={opt.id} type="button" onClick={() => onChangePos(opt.id)}
              className={cn(
                "min-h-10 rounded-md px-2.5 py-1 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 sm:min-h-8",
                activePos === opt.id ? "bg-primary text-primary-foreground" : "bg-muted/60 text-muted-foreground hover:text-foreground",
              )}
            >
              {opt.label}
            </button>
          ))}
          <select value={activeCefr} onChange={(e) => onChangeCefr(e.target.value as DictCefrFilter)} aria-label="فیلتر سطح CEFR" className={SELECT_CLS}>
            {DICT_CEFR_OPTIONS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
          </select>
          <select value={activeStudy} onChange={(e) => onChangeStudy(e.target.value as DictStudyFilter)} aria-label="فیلتر وضعیت یادگیری در دیکشنری" className={SELECT_CLS}>
            {DICT_STUDY_OPTIONS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
          </select>
          {wordLists && wordLists.length > 0 && onChangeWordList && (
            <select value={activeWordList} onChange={(e) => onChangeWordList(e.target.value)} aria-label="فیلتر دفترچه شخصی" className={SELECT_CLS}>
              <option value="all">همه دفترچه‌ها</option>
              {wordLists.map((f) => <option key={f.id} value={f.id}>{f.name} ({f.words.length.toLocaleString("fa-IR")})</option>)}
            </select>
          )}
          <button type="button" onClick={onToggleBilingual} aria-pressed={bilingualOnly} className={cn(TOGGLE_CLS, bilingualOnly ? "border-emerald-500/45 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300" : "bg-background text-muted-foreground hover:text-foreground")}>
            <Filter size={12} aria-hidden />
            <span>فقط دارای مثال دوزبانه</span>
          </button>
          {onToggleExamFreq && (
            <button type="button" onClick={onToggleExamFreq} aria-pressed={examFreqOnly} className={cn(TOGGLE_CLS, examFreqOnly ? "border-amber-500/45 bg-amber-500/12 text-amber-800 dark:text-amber-200" : "bg-background text-muted-foreground hover:text-foreground")}>
              <Award size={12} aria-hidden />
              <span>پرتکرار امتحانی</span>
            </button>
          )}
          {hasActiveFilter && (
            <button type="button" onClick={onResetFilters} className="inline-flex min-h-10 items-center gap-1 rounded-md border border-border/70 px-2.5 text-xs font-bold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:min-h-8">
              <RotateCcw size={12} aria-hidden />
              <span>حذف فیلترها</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/50 pt-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 pl-1 text-[11px] font-bold text-muted-foreground">
              <SlidersHorizontal size={12} className="text-primary" aria-hidden />
              <span>نمایش:</span>
            </span>
            <button type="button" onClick={onToggleImages} aria-pressed={showImages} title={showImages ? "مخفی‌سازی تصاویر واژگان" : "نمایش تصاویر واژگان"} className={cn(TOGGLE_CLS, showImages ? "border-primary/40 bg-primary/10 text-primary" : "bg-background text-muted-foreground hover:bg-muted")}>
              {showImages ? <ImageIcon size={13} aria-hidden /> : <EyeOff size={13} aria-hidden />}
              <span>تصاویر</span>
            </button>
            {onToggleExampleFa && (
              <button type="button" onClick={onToggleExampleFa} aria-pressed={showExampleFa} title={showExampleFa ? "مخفی‌سازی ترجمهٔ فارسی مثال‌ها" : "نمایش ترجمهٔ فارسی مثال‌ها"} className={cn(TOGGLE_CLS, showExampleFa ? "border-primary/40 bg-primary/10 text-primary" : "bg-background text-muted-foreground hover:text-foreground")}>
                <Captions size={13} aria-hidden />
                <span>ترجمهٔ مثال</span>
              </button>
            )}
            {onToggleRecallBlur && showExampleFa && (
              <button type="button" onClick={onToggleRecallBlur} aria-pressed={recallBlur} title="محو کردن ترجمهٔ فارسی برای تمرین درک جمله (Active Recall)" className={cn(TOGGLE_CLS, recallBlur ? "border-amber-500/45 bg-amber-500/12 text-amber-800 dark:text-amber-200" : "bg-background text-muted-foreground hover:text-foreground")}>
                {recallBlur ? <EyeOff size={13} aria-hidden /> : <Eye size={13} aria-hidden />}
                <span>تمرین محو</span>
              </button>
            )}
            <button type="button" onClick={onToggleSort} className="hidden min-h-8 items-center gap-1 whitespace-nowrap rounded-md border bg-background px-2.5 py-1 text-xs font-bold text-foreground transition-colors hover:border-primary/40 sm:inline-flex">
              <ArrowDownAZ size={13} className="text-primary" aria-hidden />
              {activeSort === "lesson" ? "ترتیب درس" : "الفبایی A→Z"}
            </button>
          </div>

          {typeof filteredCount === "number" && typeof totalCount === "number" && (
            <span className="text-[11px] font-semibold text-muted-foreground tabular-nums">
              {filteredCount.toLocaleString("fa-IR")} از {totalCount.toLocaleString("fa-IR")} مدخل{hasActiveFilter ? " (فیلترشده)" : ""}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

/** پیشنهاد املایی هوشمند («آیا منظورت ... بود؟») در زمان نبود تطبیق دقیق */
export function FuzzySuggestionBanner({ suggestions, onPick }: { suggestions: readonly string[]; onPick: (word: string) => void }) {
  if (suggestions.length === 0) return null;
  return (
    <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5 text-xs">
      <span className="inline-flex items-center gap-1 font-bold text-muted-foreground">
        <SearchCheck size={14} className="text-primary" aria-hidden />
        <span>آیا منظورت</span>
      </span>
      {suggestions.map((w) => (
        <button key={w} type="button" onClick={() => onPick(w)} dir="ltr" className="font-en min-h-8 rounded-md border border-primary/35 bg-primary/10 px-2.5 py-0.5 text-xs font-black text-primary transition-colors hover:bg-primary/20">
          {w}
        </button>
      ))}
      <span className="font-bold text-muted-foreground">بود؟</span>
    </div>
  );
}
