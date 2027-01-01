"use client";

import { useMemo } from "react";
import {
  BookOpen, Bot, ClipboardList, FileText, GraduationCap,
  Layers, Library, ListOrdered, Repeat, TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn, faNum } from "@/lib/utils";
import { useBookData } from "@/lib/book-context";
import type { VocabEntry } from "@/data/types";
import type { useDailyGoal } from "@/lib/goal-store";
import type { ViewId } from "../app-header";
import { TodayGoalRing } from "./command-hub/today-goal-ring";

export interface AttemptStats {
  attempts: number;
  accuracy: number;
  best: number;
}

export interface ChartPoint {
  id: string;
  accuracy: number;
  category: string;
  idx: number;
}

export interface FeatureCardItem {
  view: ViewId;
  title: string;
  desc: string;
  icon: React.ComponentType<{ size?: number | string; className?: string }>;
  stat?: string;
}

export function useWordOfDay(vocab: VocabEntry[]) {
  return useMemo(() => {
    const day = Math.floor(Date.now() / 86400000);
    return vocab[day % vocab.length];
  }, [vocab]);
}

export function useFeatureCards(): FeatureCardItem[] {
  const data = useBookData();
  return useMemo(
    () => [
      { view: "contents", title: "فهرست فصل‌ها", desc: "مسیر یادگیری گام‌به‌گام کتاب", icon: ListOrdered },
      { view: "vocab", title: "واژگان تعاملی", desc: "جستجو، کارت فلپ و علامت‌گذاری واژه‌های یادگرفته", icon: BookOpen, stat: `${faNum(data.stats.words)} واژه` },
      { view: "flashcards", title: "تمرین واژه‌ها", desc: "فلاش‌کارت SRS و بازی تطبیق واژه و معنی", icon: Layers, stat: "SRS" },
      { view: "grammar", title: "درسنامه گرامر", desc: "درسنامه‌های گرامر با جدول‌ها و مثال‌های ترجمه‌شده", icon: GraduationCap, stat: `${faNum(data.stats.grammarLessons)} درسنامه` },
      { view: "quiz", title: "آزمون تعاملی", desc: "بانک سؤال واقعی کتاب با فیلتر سطح، چالش روزانه و هفتگی", icon: ClipboardList, stat: `${faNum(data.stats.questions)} تست` },
      { view: "stats", title: "آمار و نشان‌ها", desc: "کارنامه یادگیری، نمودار دقت و ۱۶ نشان افتخار", icon: TrendingUp, stat: "۱۶ نشان" },
      { view: "texts", title: "متن و مکالمه", desc: "ریدینگ‌ها و مکالمه‌ها با روایت صوتی", icon: FileText, stat: `${faNum(data.stats.readings + data.stats.conversations)} متن` },
      { view: "dict", title: "دیکشنری", desc: "تعریف انگلیسی به انگلیسی با تلفظ و مثال", icon: Library, stat: `${faNum(data.stats.dictionary)} مدخل` },
      { view: "verbs", title: "افعال بی‌قاعده", desc: "جدول کامل افعال با جستجو", icon: Repeat, stat: `${faNum(data.stats.verbs)} فعل` },
      { view: "tutor", title: "دستیار هوشمند", desc: "تمرین مکالمه با معلم AI فارسی‌زبان", icon: Bot, stat: "۲۴/۷" },
    ],
    [data.stats],
  );
}

/**
 * هیروی تطبیقی (Adaptive Hero):
 * - کاربر بازگشتی: نوار هدر فشرده بدون دکمهٔ Primary رقیب تا مرکز فرماندهی امروز بالای خط تا دیده شود.
 * - کاربر جدید: معرفی تمیز کتاب با متادیتای بدون کپسول و دکمه‌های فرعی هماهنگ.
 */
export function HomeHeroSection({
  userName,
  streakCount,
  isReturningUser = false,
  onNavigate,
}: {
  userName: string;
  streakCount: number;
  isReturningUser?: boolean;
  onNavigate: (v: ViewId) => void;
}) {
  const data = useBookData();

  if (isReturningUser) {
    return (
      <section className="rise-in flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card/85 px-4 py-3 sm:px-5">
        <div className="min-w-0 space-y-0.5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <h1 className="truncate text-base font-black tracking-tight text-foreground sm:text-lg">
              {data.info.title}
            </h1>
            <span className="font-en text-xs font-medium text-muted-foreground" dir="ltr">
              {data.info.subtitle}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            {userName ? `سلام ${userName}، خوش برگشتی` : "خوش برگشتی"}
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span>{data.info.edition}</span>
            {streakCount > 0 && (
              <>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span>زنجیره {faNum(streakCount)} روزه</span>
              </>
            )}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => onNavigate("contents")} className="min-h-9 gap-1.5 text-xs font-bold">
            <ListOrdered size={14} /> فهرست فصل‌ها
          </Button>
          <Button variant="ghost" size="sm" onClick={() => onNavigate("quiz")} className="min-h-9 gap-1.5 text-xs font-bold text-muted-foreground hover:text-foreground">
            <ClipboardList size={14} /> بانک آزمون
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className="relative overflow-hidden rounded-2xl border bg-gradient-to-bl from-primary/10 via-card to-accent/15 px-5 py-6 sm:px-7 sm:py-7">
      <div className="relative space-y-3">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium text-muted-foreground">
          <span className="font-bold text-primary">{data.info.price}</span>
          <span aria-hidden="true">·</span>
          <span>{data.info.edition}</span>
          <span aria-hidden="true">·</span>
          <span className="font-en" dir="ltr">{data.info.subtitle}</span>
        </p>

        <h1 className="text-2xl font-black leading-snug tracking-tight text-foreground sm:text-3xl">
          {data.info.title}
        </h1>

        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          {userName ? `سلام ${userName}! ` : ""}
          کتاب وب تعاملی با روایت صوتی واژه‌ها و متن‌ها، درسنامه‌های گرامر، بانک {faNum(data.stats.questions)} تست واقعی و تمرین هوشمند — از «برنامهٔ امروز» زیر شروع کن.
        </p>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => onNavigate("contents")} className="min-h-9 gap-1.5 text-xs font-bold">
              <BookOpen size={15} /> فهرست فصل‌ها
            </Button>
            <Button variant="ghost" size="sm" onClick={() => onNavigate("quiz")} className="min-h-9 gap-1.5 text-xs font-bold text-muted-foreground hover:text-foreground">
              <ClipboardList size={15} /> مرور بانک آزمون
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function HomeDailyGoalCard({
  daily,
  onNavigate,
}: {
  daily: ReturnType<typeof useDailyGoal>;
  onNavigate: (v: ViewId) => void;
}) {
  return (
    <section className="flex h-full w-full">
      <Card className={cn("rise-in flex h-full w-full flex-col justify-between border", daily.todayPoints >= daily.goal ? "border-primary/40" : "border-border")}>
        <CardContent className="flex h-full flex-col justify-between gap-4 p-5">
          <TodayGoalRing daily={daily} />
          <Button variant="outline" onClick={() => onNavigate("vocab")} className="w-full gap-2">
            <BookOpen size={16} /> یادگیری واژه‌های امروز
          </Button>
        </CardContent>
      </Card>
    </section>
  );
}
