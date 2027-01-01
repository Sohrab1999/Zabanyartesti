"use client";

import {
  CalendarCheck, CalendarRange, CheckCircle2, Download,
  Layers, ListChecks, Loader2, NotebookPen, Play, Star, Trash2,
} from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import type { DailyInfo } from "@/lib/daily-store";
import type { WeeklyInfo } from "@/lib/weekly-store";
import type { Pulse } from "@/lib/use-daily-pulse";
import type { Mode } from "./types";

export type PulseInfo = { daily: Pulse | null; weekly: Pulse | null };

export interface QuizHistoryCardProps {
  daily: DailyInfo; weekly: WeeklyInfo; pulses: PulseInfo;
  practiceIds: string[]; starredQIds: string[]; starredQCount: number;
  mistakeCount: number; combinedIds: string[];
  loading: boolean; exporting: boolean;
  startDaily: () => void; startWeekly: () => void;
  startPracticeRound: (ids: string[], nextMode?: Mode) => void;
  startQuiz: (nextMode?: Mode) => void;
  exportMistakesCsv: () => void; clearMistakes: () => void;
}

export function QuizHistoryCard({
  daily, weekly, pulses, practiceIds, starredQIds, starredQCount, mistakeCount,
  combinedIds, loading, exporting, startDaily, startWeekly, startPracticeRound,
  startQuiz, exportMistakesCsv, clearMistakes,
}: QuizHistoryCardProps) {
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-500/35 bg-gradient-to-l from-amber-500/10 via-amber-500/4 to-transparent p-4">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <CalendarCheck size={19} aria-hidden />
            </span>
            <div className="min-w-0 flex-1 space-y-1">
              <p className="flex flex-wrap items-center gap-1.5 text-[13.5px] font-black">
                <span>چالش روزانه</span>
                <span className="text-[11px] font-semibold tabular-nums text-amber-700 dark:text-amber-300">· ۵ سؤال بدون زمان</span>
              </p>
              <p className="text-[11.5px] leading-5 text-muted-foreground tabular-nums">
                {daily.doneToday
                  ? `امروز انجامش دادی (بهترین: ${daily.bestToday?.toLocaleString("fa-IR")}٪ · مجموع ${daily.totalDone.toLocaleString("fa-IR")} چالش)`
                  : "۵ سؤال امروز برای همه یکسان است — زنجیره‌ات را شارژ کن."}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-amber-500/15 pt-2.5">
            <div className="min-w-0 text-[11px] font-bold tabular-nums">
              {pulses.daily && pulses.daily.players > 0 ? (
                <span className="text-amber-700 dark:text-amber-300">
                  امروز {pulses.daily.players.toLocaleString("fa-IR")} نفر
                  {pulses.daily.avg !== null && <> · میانگین {pulses.daily.avg.toLocaleString("fa-IR")}٪</>}
                </span>
              ) : daily.doneToday ? (
                <span className="inline-flex items-center gap-1 text-primary"><CheckCircle2 size={12} /> تکمیل شد ({daily.bestToday?.toLocaleString("fa-IR")}٪)</span>
              ) : (
                <span className="text-muted-foreground">امروز انجام نشده</span>
              )}
            </div>
            <Button onClick={startDaily} disabled={loading} className="min-h-10 shrink-0 gap-1.5 bg-amber-500 px-4 text-white hover:bg-amber-600">
              {loading ? <Loader2 size={14} className="animate-spin" /> : <CalendarCheck size={14} />}
              {daily.doneToday ? "دوباره" : "شروع"}
            </Button>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-violet-500/35 bg-gradient-to-l from-violet-500/10 via-violet-500/4 to-transparent p-4">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-violet-600 dark:text-violet-400">
              <CalendarRange size={19} aria-hidden />
            </span>
            <div className="min-w-0 flex-1 space-y-1">
              <p className="flex flex-wrap items-center gap-1.5 text-[13.5px] font-black">
                <span>چالش هفتگی</span>
                <span className="text-[11px] font-semibold tabular-nums text-violet-700 dark:text-violet-300">· هفتهٔ {weekly.weekIndex.toLocaleString("fa-IR")} · ۱۰ سؤال</span>
              </p>
              <p className="text-[11.5px] leading-5 text-muted-foreground tabular-nums">
                {weekly.doneThisWeek
                  ? `این هفته انجامش دادی (رکورد: ${weekly.bestThisWeek?.toLocaleString("fa-IR")}٪ · مجموع ${weekly.totalDone.toLocaleString("fa-IR")} هفته)`
                  : "۱۰ سؤال مشترک این هفته برای رقابت هفتگی تا شنبهٔ بعد."}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-violet-500/15 pt-2.5">
            <div className="min-w-0 text-[11px] font-bold tabular-nums">
              {pulses.weekly && pulses.weekly.players > 0 ? (
                <span className="text-violet-700 dark:text-violet-300">
                  این هفته {pulses.weekly.players.toLocaleString("fa-IR")} نفر
                  {pulses.weekly.avg !== null && <> · میانگین {pulses.weekly.avg.toLocaleString("fa-IR")}٪</>}
                </span>
              ) : weekly.doneThisWeek ? (
                <span className="inline-flex items-center gap-1 text-primary"><CheckCircle2 size={12} /> تکمیل شد ({weekly.bestThisWeek?.toLocaleString("fa-IR")}٪)</span>
              ) : (
                <span className="text-muted-foreground">این هفته انجام نشده</span>
              )}
            </div>
            <Button onClick={startWeekly} disabled={loading} className="min-h-10 shrink-0 gap-1.5 bg-violet-600 px-4 text-white hover:bg-violet-700">
              {loading ? <Loader2 size={14} className="animate-spin" /> : <CalendarRange size={14} />}
              {weekly.doneThisWeek ? "دوباره" : "شروع"}
            </Button>
          </div>
        </div>
      </div>

      {practiceIds.length > 0 && (
        <div className="flex items-center gap-3 rounded-2xl border border-primary/35 bg-primary/5 p-3.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary"><ListChecks size={18} /></span>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-black">تمرین پراشتباه‌ها · <span className="tabular-nums text-primary">{practiceIds.length.toLocaleString("fa-IR")} سؤال</span></p>
            <p className="mt-0.5 truncate text-[11px] text-muted-foreground">انتخاب‌شده از بخش کارنامه و آمار</p>
          </div>
          <Button size="sm" onClick={() => startPracticeRound(practiceIds)} disabled={loading} className="min-h-10 shrink-0 gap-1.5 px-3.5">
            {loading ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}شروع
          </Button>
        </div>
      )}

      {mistakeCount > 0 && (
        <div className="space-y-2.5 rounded-2xl border border-amber-500/35 bg-amber-500/5 p-3.5">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400"><NotebookPen size={18} /></span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-black">مرور اشتباهات · <span className="tabular-nums text-amber-700 dark:text-amber-300">{mistakeCount.toLocaleString("fa-IR")} سؤال</span></p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">پاسخ درست، سؤال را از دفتر خطاها پاک می‌کند.</p>
            </div>
            <Button size="sm" onClick={() => startQuiz("review")} disabled={loading} className="min-h-10 shrink-0 gap-1.5 bg-amber-500 px-3.5 text-white hover:bg-amber-600">
              {loading ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}مرور
            </Button>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-amber-500/15 pt-2">
            <button type="button" onClick={exportMistakesCsv} disabled={exporting} className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted-foreground transition-colors hover:text-primary disabled:opacity-50">
              {exporting ? <Loader2 size={12} className="animate-spin" /> : <Download size={12} />}خروجی CSV
            </button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <button type="button" className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted-foreground transition-colors hover:text-destructive">
                  <Trash2 size={12} />پاک‌کردن دفتر
                </button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>دفتر خطاها کامل پاک شود؟</AlertDialogTitle>
                  <AlertDialogDescription>
                    همهٔ {mistakeCount.toLocaleString("fa-IR")} سؤال ثبت‌شده در دفتر اشتباهات این کتاب حذف می‌شوند و این کار برگشت‌پذیر نیست.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>انصراف</AlertDialogCancel>
                  <AlertDialogAction onClick={() => { clearMistakes(); toast.info("دفتر اشتباهات پاک شد."); }} className="bg-destructive text-white hover:bg-destructive/90">
                    بله، پاک کن
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      )}

      {starredQCount > 0 && (
        <div className="flex items-center gap-3 rounded-2xl border border-yellow-500/35 bg-yellow-500/5 p-3.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-yellow-500/15 text-yellow-600 dark:text-yellow-400"><Star size={18} /></span>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-black">سؤال‌های ستاره‌دار · <span className="tabular-nums text-yellow-700 dark:text-yellow-300">{starredQCount.toLocaleString("fa-IR")} سؤال</span></p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">مرور هدفمند نکته‌های علامت‌زده</p>
          </div>
          <Button size="sm" onClick={() => startPracticeRound(starredQIds.slice(0, 60), "starred")} disabled={loading} className="min-h-10 shrink-0 gap-1.5 bg-yellow-500 px-3.5 text-white hover:bg-yellow-600">
            {loading ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}شروع
          </Button>
        </div>
      )}

      {mistakeCount > 0 && starredQCount > 0 && combinedIds.length > mistakeCount && (
        <div className="flex items-center gap-3 rounded-2xl border border-teal-500/35 bg-teal-500/5 p-3.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-500/15 text-teal-600 dark:text-teal-400"><Layers size={18} /></span>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-black">مرور ترکیبی · <span className="tabular-nums text-teal-700 dark:text-teal-300">{combinedIds.length.toLocaleString("fa-IR")} سؤال</span></p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">اشتباهات دفتر + ستاره‌دارها در یک دور</p>
          </div>
          <Button size="sm" onClick={() => startPracticeRound(combinedIds, "combined")} disabled={loading} className="min-h-10 shrink-0 gap-1.5 bg-teal-600 px-3.5 text-white hover:bg-teal-700">
            {loading ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}مرور
          </Button>
        </div>
      )}
    </div>
  );
}
