"use client";

import { useState, type ReactNode } from "react";
import { CircleDashed, Layers, Printer, Sprout, Star, Target } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { VocabEntry } from "@/data/types";
import { cn, faNum } from "@/lib/utils";
import type { ViewId } from "../app-header";
import { PrintFlashcards } from "../print-flashcards";
import type { BookSrsBoxBucket } from "../review/review-metrics";
import { CardDirectionControls } from "./card-direction-controls";
import { SESSION_SIZE_OPTIONS, type FlashcardDirection, type FlashcardSessionSize } from "./flashcard-prefs";
import { ALL_LESSONS } from "./flashcard-session";
import { FlashcardSetupSidebar } from "./flashcard-setup-sidebar";

export interface FlashcardSetupProps {
  totalBookWords: number;
  lessons: { lesson: number; label: string }[];
  lesson: number;
  onSelectLesson: (lesson: number) => void;
  weakOnly: boolean;
  onToggleWeakOnly: () => void;
  starredOnly: boolean;
  onToggleStarredOnly: () => void;
  unlearnedOnly?: boolean;
  onToggleUnlearnedOnly?: () => void;
  starredCount: number;
  unlearnedCount: number;
  weakCount: number;
  dueCount: number;
  boxBuckets: readonly BookSrsBoxBucket[];
  pool: VocabEntry[];
  sessionSize: FlashcardSessionSize;
  onChangeSessionSize: (size: FlashcardSessionSize) => void;
  cardDirection: FlashcardDirection;
  onChangeCardDirection: (dir: FlashcardDirection) => void;
  autoSpeak: boolean;
  onToggleAutoSpeak: () => void;
  typingInReverse: boolean;
  onToggleTypingInReverse: () => void;
  onStart: () => void;
  onNavigate?: (v: ViewId) => void;
}

function FilterSwitchRow({
  checked, onToggle, title, desc, icon, tone,
}: {
  checked: boolean; onToggle: () => void; title: string; desc: string; icon: ReactNode; tone: "amber" | "yellow" | "sky";
}) {
  const toneCls = tone === "amber"
    ? { box: "border-amber-500/50 bg-amber-500/10 shadow-sm", icon: "bg-amber-500/20 text-amber-600 dark:text-amber-400", text: "text-amber-700 dark:text-amber-300", track: "bg-amber-500" }
    : tone === "sky"
      ? { box: "border-sky-500/50 bg-sky-500/10 shadow-sm", icon: "bg-sky-500/20 text-sky-600 dark:text-sky-400", text: "text-sky-700 dark:text-sky-300", track: "bg-sky-500" }
      : { box: "border-yellow-500/50 bg-yellow-500/10 shadow-sm", icon: "bg-yellow-500/20 text-yellow-600 dark:text-yellow-400", text: "text-yellow-700 dark:text-yellow-300", track: "bg-yellow-500" };

  return (
    <button
      type="button" role="switch" aria-checked={checked} onClick={onToggle}
      className={cn("flex w-full items-center gap-3 rounded-2xl border p-3.5 text-right transition-all", checked ? toneCls.box : "border-border bg-card hover:bg-muted/60")}
    >
      <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", checked ? toneCls.icon : "bg-muted text-muted-foreground")}>{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5 text-[13px] font-black">
          {title}
          {checked && <span className={cn("text-[11px] font-bold", toneCls.text)}>· فعال</span>}
        </span>
        <span className="mt-0.5 block text-[11px] text-muted-foreground">{desc}</span>
      </span>
      <span className={cn("relative h-6 w-11 shrink-0 rounded-full transition-colors", checked ? toneCls.track : "bg-muted-foreground/25")}>
        <span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all", checked ? "right-0.5" : "right-[22px]")} />
      </span>
    </button>
  );
}

export function FlashcardSetup(props: FlashcardSetupProps) {
  const {
    totalBookWords, lessons, lesson, onSelectLesson, weakOnly, onToggleWeakOnly,
    starredOnly, onToggleStarredOnly, unlearnedOnly = false, onToggleUnlearnedOnly, starredCount, unlearnedCount, weakCount, dueCount,
    boxBuckets, pool, sessionSize, onChangeSessionSize, cardDirection, onChangeCardDirection,
    autoSpeak, onToggleAutoSpeak, typingInReverse, onToggleTypingInReverse, onStart, onNavigate,
  } = props;
  const [printEntries, setPrintEntries] = useState<VocabEntry[] | null>(null);
  const pillCls = (active: boolean) =>
    cn(
      "flex min-h-9 items-center whitespace-nowrap rounded-full border px-3.5 text-[12px] font-bold transition-all active:scale-95",
      active ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/25" : "text-muted-foreground hover:bg-muted",
    );

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-4">
      <Card className="rise-in">
        <CardContent className="space-y-5 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Layers size={22} aria-hidden />
              </span>
              <div>
                <h2 className="text-lg font-black">تمرین فلش‌کارت</h2>
                <p className="text-xs text-muted-foreground">دور {faNum(sessionSize)} واژه‌ای — مرور هوشمند با سیستم SRS</p>
              </div>
            </div>
            <Button
              variant="outline" className="min-h-10 shrink-0 gap-1.5 text-xs font-bold"
              onClick={() => (pool.length ? setPrintEntries(pool) : toast.error("واژه‌ای برای چاپ در این محدوده نیست"))}
            >
              <Printer size={15} aria-hidden /> چاپ فلش‌کارت
            </Button>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/8 p-3 text-[11px] leading-5 text-muted-foreground">
            <Sprout size={15} className="mt-0.5 shrink-0 text-amber-500" aria-hidden />
            <p>هر واژه با زمان‌بندی SM-2 زمان مرور بعدی مخصوص خودش را می‌گیرد: «نمی‌دونم» ۱۰ دقیقه بعد، «سخت» با رشد کم و «بلد بودم» با رشد نمایی فاصله.</p>
          </div>

          <div>
            <p className="mb-2 text-[13px] font-bold">کدام درس؟</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => onSelectLesson(ALL_LESSONS)} className={pillCls(lesson === ALL_LESSONS)}>
                کل کتاب ({faNum(totalBookWords)} واژه)
              </button>
              {lessons.filter((l) => l.lesson > 0).map((l) => (
                <button key={l.lesson} type="button" onClick={() => onSelectLesson(l.lesson)} className={pillCls(lesson === l.lesson)}>
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 rounded-2xl border bg-muted/25 p-3.5 sm:grid-cols-2">
            <div>
              <p className="mb-2 text-[12px] font-bold">تعداد کارت در هر دور</p>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="اندازه دور تمرین">
                {SESSION_SIZE_OPTIONS.map((sz) => (
                  <button key={sz} type="button" onClick={() => onChangeSessionSize(sz)} aria-pressed={sessionSize === sz} className={pillCls(sessionSize === sz)}>
                    {faNum(sz)} واژه
                  </button>
                ))}
              </div>
            </div>
            <CardDirectionControls
              cardDirection={cardDirection}
              onChangeCardDirection={onChangeCardDirection}
              autoSpeak={autoSpeak}
              onToggleAutoSpeak={onToggleAutoSpeak}
              typingInReverse={typingInReverse}
              onToggleTypingInReverse={onToggleTypingInReverse}
            />
          </div>

          <FilterSwitchRow checked={weakOnly} onToggle={onToggleWeakOnly} title="فقط واژه‌های ضعیف" desc="فقط واژه‌های دیده‌نشده یا در دو مرحله اول SRS تمرین می‌شوند." icon={<Target size={18} aria-hidden />} tone="amber" />
          <FilterSwitchRow checked={starredOnly} onToggle={onToggleStarredOnly} title="فقط ستاره‌دارها" desc={`فقط واژه‌هایی که در نمای واژگان ستاره زدی (${faNum(starredCount)} واژه) تمرین می‌شوند.`} icon={<Star size={18} aria-hidden />} tone="yellow" />
          {onToggleUnlearnedOnly && (
            <FilterSwitchRow checked={unlearnedOnly} onToggle={onToggleUnlearnedOnly} title="فقط یادگرفته‌نشده‌ها" desc={`فقط واژه‌هایی که هنوز تیک یادگیری نخورده‌اند (${faNum(unlearnedCount)} واژه در این محدوده).`} icon={<CircleDashed size={18} aria-hidden />} tone="sky" />
          )}

          {printEntries && (
            <PrintFlashcards
              entries={printEntries}
              scopeLabel={lesson === ALL_LESSONS ? "کل کتاب" : lessons.find((l) => l.lesson === lesson)?.label}
              onClose={() => setPrintEntries(null)}
            />
          )}
        </CardContent>
      </Card>

      <FlashcardSetupSidebar
        boxBuckets={boxBuckets}
        dueCount={dueCount}
        unlearnedCount={unlearnedCount}
        weakCount={weakCount}
        poolLength={pool.length}
        weakOnly={weakOnly}
        starredOnly={starredOnly}
        sessionSize={sessionSize}
        onStart={onStart}
        onNavigate={onNavigate}
      />
    </div>
  );
}
