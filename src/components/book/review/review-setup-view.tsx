"use client";

import { Brain, CalendarClock, Layers, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { NEW_LIMIT_OPTIONS } from "@/lib/srs-store";
import { formatInterval, RELEARN_MS } from "@/lib/srs-engine";
import { CardDirectionControls } from "../flashcard/card-direction-controls";
import type { FlashcardDirection } from "../flashcard/flashcard-prefs";
import { fa, QUEUE_CAP, type QueueCard, type ReviewScope } from "./review-engine";
import { ReviewLeechesCard } from "./review-leeches-card";

export interface ReviewSetupViewProps {
  dueCount: number;
  newRemaining: number;
  inCycle: number;
  newLimit: number;
  leeches: QueueCard[];
  forecast: { label: string; count: number }[];
  forecastMax: number;
  preview: QueueCard[];
  lessons: { lesson: number; label: string }[];
  hasVerbs: boolean;
  scope: ReviewScope;
  onChangeScope: (scope: ReviewScope) => void;
  cardDirection: FlashcardDirection;
  onChangeCardDirection: (dir: FlashcardDirection) => void;
  autoSpeak: boolean;
  onToggleAutoSpeak: () => void;
  typingInReverse: boolean;
  onToggleTypingInReverse: () => void;
  onChangeLimit: (n: number) => void;
  onStartLeechSession: () => void;
  onBeginSession: (cards: QueueCard[]) => void;
  onNavigate?: (v: string) => void;
}

export function ReviewSetupView({
  dueCount, newRemaining, inCycle, newLimit, leeches, forecast, forecastMax, preview,
  lessons, hasVerbs, scope, onChangeScope, cardDirection, onChangeCardDirection,
  autoSpeak, onToggleAutoSpeak, typingInReverse, onToggleTypingInReverse,
  onChangeLimit, onStartLeechSession, onBeginSession, onNavigate,
}: ReviewSetupViewProps) {
  const chipCls = (active: boolean) =>
    cn(
      "flex min-h-9 items-center whitespace-nowrap rounded-full border px-3.5 text-[12px] font-bold transition-all active:scale-95",
      active ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/25" : "text-muted-foreground hover:bg-muted",
    );

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-4">
      <Card className="rise-in">
        <CardContent className="space-y-5 p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Brain size={24} aria-hidden />
            </span>
            <div>
              <h1 className="text-lg font-black">مرور هوشمند امروز</h1>
              <p className="text-xs leading-5 text-muted-foreground">
                الگوریتم SM-2 — هر کارت دقیقاً لحظه‌ای تکرار می‌شود که نزدیک فراموشی‌ات باشی.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="list" aria-label="آمار مرور امروز">
            <div role="listitem" className="rounded-2xl border border-amber-500/25 bg-amber-500/8 p-3 text-center">
              <p className="text-2xl font-black tabular-nums text-amber-600 dark:text-amber-400">{fa(dueCount)}</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">سررسید امروز</p>
            </div>
            <div role="listitem" className="rounded-2xl border border-emerald-500/25 bg-emerald-500/8 p-3 text-center">
              <p className="text-2xl font-black tabular-nums text-emerald-600 dark:text-emerald-400">{fa(newRemaining)}</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">نو باقی‌مانده امروز</p>
            </div>
            <div role="listitem" className="rounded-2xl border bg-muted/40 p-3 text-center">
              <p className="text-2xl font-black tabular-nums text-amber-600 dark:text-amber-400">{fa(leeches.length)}</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">دردسرساز</p>
            </div>
            <div role="listitem" className="rounded-2xl border bg-muted/40 p-3 text-center">
              <p className="text-2xl font-black tabular-nums text-teal-600 dark:text-teal-400">{fa(inCycle)}</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">کارت در چرخه</p>
            </div>
          </div>

          <div>
            <p className="mb-2 text-[13px] font-bold">محدودهٔ مرور</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="فیلتر محدودهٔ مرور">
              <button type="button" onClick={() => onChangeScope("all")} aria-pressed={scope === "all"} className={chipCls(scope === "all")}>
                کل کتاب (پیشنهادی)
              </button>
              {lessons.filter((l) => l.lesson > 0).map((l) => (
                <button key={l.lesson} type="button" onClick={() => onChangeScope(l.lesson)} aria-pressed={scope === l.lesson} className={chipCls(scope === l.lesson)}>
                  {l.label}
                </button>
              ))}
              {hasVerbs && (
                <button type="button" onClick={() => onChangeScope("verbs")} aria-pressed={scope === "verbs"} className={chipCls(scope === "verbs")}>
                  فقط افعال بی‌قاعده
                </button>
              )}
            </div>
          </div>

          <div className="grid gap-3 rounded-2xl border bg-muted/25 p-3.5 sm:grid-cols-2">
            <div>
              <p className="mb-2 text-[12px] font-bold">سقف کارت نو روزانه</p>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="سقف کارت نو روزانه">
                {NEW_LIMIT_OPTIONS.map((n) => (
                  <button key={n} type="button" onClick={() => onChangeLimit(n)} aria-pressed={newLimit === n} className={cn(chipCls(newLimit === n), "min-w-10 justify-center tabular-nums")}>
                    {fa(n)}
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

          <div>
            <p className="mb-3 flex items-center gap-1.5 text-[13px] font-bold">
              <CalendarClock size={15} className="text-amber-500" aria-hidden />
              پیش‌بینی بار مرور ۷ روز آینده
            </p>
            <div
              className="grid grid-cols-7 gap-1.5 sm:gap-2"
              role="img"
              aria-label={`بار مرور ۷ روز آینده: ${forecast.map((f) => `${f.label} ${fa(f.count)} کارت`).join("، ")}`}
            >
              {forecast.map((f, i) => (
                <div key={i} className="flex flex-col items-center gap-1">
                  <span className="h-4 text-[11px] font-black tabular-nums text-amber-600 dark:text-amber-400">
                    {f.count > 0 ? fa(f.count) : ""}
                  </span>
                  <div className="flex h-20 w-full items-end overflow-hidden rounded-lg bg-muted/50">
                    <div
                      className="w-full rounded-t bg-amber-500/60"
                      style={{ height: `${f.count > 0 ? Math.max(8, Math.round((f.count / forecastMax) * 100)) : 0}%` }}
                    />
                  </div>
                  <span className="max-w-full truncate text-[11px] text-muted-foreground">{f.label}</span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="mt-4 space-y-4 lg:mt-0">
        <ReviewLeechesCard leeches={leeches} onStartLeechSession={onStartLeechSession} />

        <Card className="rise-in-2">
          <CardContent className="space-y-3 p-5">
            <Button size="lg" className="h-12 w-full gap-2 text-base tabular-nums" disabled={preview.length === 0} onClick={() => onBeginSession(preview)}>
              <Play size={18} aria-hidden />
              شروع مرور ({fa(preview.length)} کارت)
            </Button>
            {preview.length === 0 ? (
              <p className="text-center text-[13px] font-bold text-emerald-600 dark:text-emerald-400">
                همه‌چیز در این محدوده مرور شده! فردا دوباره سر بزن.
              </p>
            ) : (
              <p className="text-center text-[11px] tabular-nums text-muted-foreground">
                صف امروز: {fa(dueCount)} کارت سررسید + تا {fa(newRemaining)} کارت نو — سقف جلسه {fa(QUEUE_CAP)} کارت.
              </p>
            )}
            <p className="rounded-xl bg-muted/60 p-3 text-[11px] leading-5 text-muted-foreground">
              سه دکمهٔ پاسخ: «نمی‌دونم» کارت را {formatInterval(RELEARN_MS)} دیگر برمی‌گرداند · «سخت» فاصلهٔ کوتاه‌تری
              می‌سازد · «بلد بودم» فاصلهٔ مرور را نمایی بلند می‌کند. میان‌برها: Space فلیپ · 1/2/3 درجه‌ها · F ستاره · Ctrl+Z واگرد.
            </p>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate("flashcards")}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-border py-2 text-[11px] font-bold text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
              >
                <Layers size={13} aria-hidden />
                تمرین آزاد درسی / چاپ فلش‌کارت
              </button>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
