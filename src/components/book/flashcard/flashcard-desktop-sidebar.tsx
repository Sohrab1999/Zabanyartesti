"use client";

import { ArrowLeft, ArrowRight, Keyboard, Layers, Undo2, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn, faNum } from "@/lib/utils";

export interface UpcomingCardItem {
  word: string;
  label?: string;
}

export interface FlashcardDesktopSidebarProps {
  index: number;
  total: number;
  knownCount: number;
  hardCount: number;
  againCount: number;
  upcoming: UpcomingCardItem[];
  canUndo?: boolean;
  onUndo?: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onSpeak?: () => void;
}

const DESKTOP_SHORTCUTS: ReadonlyArray<{ label: string; keys: readonly string[] }> = [
  { label: "برگرداندن کارت", keys: ["Space"] },
  { label: "نمی‌دونم / سخت / بلد بودم", keys: ["1", "2", "3"] },
  { label: "پخش تلفظ / ستاره‌دار کردن", keys: ["S", "F"] },
  { label: "واگرد آخرین کارت", keys: ["Ctrl+Z"] },
  { label: "کارت قبلی / بعدی", keys: ["→", "←"] },
];

/**
 * پنل کناری استودیوی دسکتاپ برای فلش‌کارت و مرور هوشمند.
 * شامل آمار زندهٔ جلسه، صف واژه‌های نوبت بعد، دکمهٔ واگرد و راهنمای کامل میان‌برهای صفحه‌کلید.
 */
export function FlashcardDesktopSidebar({
  index,
  total,
  knownCount,
  hardCount,
  againCount,
  upcoming,
  canUndo = false,
  onUndo,
  onPrev,
  onNext,
  onSpeak,
}: FlashcardDesktopSidebarProps) {
  const answered = knownCount + hardCount + againCount;
  const accuracy = answered > 0 ? Math.round(((knownCount + hardCount) / answered) * 100) : 100;

  return (
    <aside
      aria-label="پنل کناری جلسهٔ مطالعه در دسکتاپ"
      className="hidden space-y-3.5 lg:sticky lg:top-20 lg:block"
    >
      <Card className="border-primary/25 bg-gradient-to-b from-primary/8 to-transparent">
        <CardContent className="space-y-3.5 p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-[12.5px] font-black">
              <Layers size={15} className="text-primary" aria-hidden />
              وضعیت زندهٔ جلسه
            </p>
            <span className="text-[11px] font-bold tabular-nums text-primary">
              دقت: {faNum(accuracy)}٪
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl border border-primary/25 bg-primary/10 p-2">
              <p className="text-base font-black tabular-nums text-primary">{faNum(knownCount)}</p>
              <p className="text-[11px] font-bold text-muted-foreground">بلد بودم</p>
            </div>
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-2">
              <p className="text-base font-black tabular-nums text-amber-600 dark:text-amber-400">
                {faNum(hardCount)}
              </p>
              <p className="text-[11px] font-bold text-muted-foreground">سخت</p>
            </div>
            <div className="rounded-xl border border-destructive/25 bg-destructive/10 p-2">
              <p className="text-base font-black tabular-nums text-destructive">{faNum(againCount)}</p>
              <p className="text-[11px] font-bold text-muted-foreground">نمی‌دونم</p>
            </div>
          </div>

          {(onPrev || onNext || onSpeak) && (
            <div className="flex items-center gap-1.5 pt-1">
              {onPrev && (
                <Button type="button" variant="outline" size="sm" disabled={index <= 0} onClick={onPrev} className="h-8 flex-1 gap-1 whitespace-nowrap text-[11px]">
                  <ArrowRight size={13} aria-hidden /> قبلی
                </Button>
              )}
              {onSpeak && (
                <Button type="button" variant="secondary" size="sm" onClick={onSpeak} title="پخش تلفظ صوتی (کلید S)" className="h-8 gap-1 whitespace-nowrap px-2.5 text-[11px]">
                  <Volume2 size={13} aria-hidden /> تلفظ
                </Button>
              )}
              {onNext && (
                <Button type="button" variant="outline" size="sm" disabled={index + 1 >= total} onClick={onNext} className="h-8 flex-1 gap-1 whitespace-nowrap text-[11px]">
                  بعدی <ArrowLeft size={13} aria-hidden />
                </Button>
              )}
            </div>
          )}

          {onUndo && canUndo && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onUndo}
              className="h-8 w-full gap-1.5 border-amber-500/40 text-[11px] font-bold text-amber-700 hover:bg-amber-500/10 dark:text-amber-300"
            >
              <Undo2 size={13} aria-hidden />
              واگرد آخرین کارت (Ctrl+Z)
            </Button>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-2.5 p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[12px] font-black">واژه‌های نوبت بعد</p>
            <span className="text-[11px] tabular-nums text-muted-foreground">
              {faNum(Math.max(0, total - index - 1))} کارت مانده
            </span>
          </div>
          {upcoming.length > 0 ? (
            <ul className="space-y-1.5">
              {upcoming.map((item, i) => (
                <li
                  key={`${item.word}-${i}`}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-xl border bg-muted/30 px-3 py-1.5 text-xs",
                    i === 0 && "border-primary/30 bg-primary/5",
                  )}
                >
                  <span dir="ltr" className="font-en truncate font-bold text-foreground">
                    {item.word}
                  </span>
                  {item.label && <span className="shrink-0 text-[11px] text-muted-foreground">{item.label}</span>}
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-2 text-center text-[11px] text-muted-foreground">
              این آخرین کارتِ این نوبت است
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-2 p-4">
          <p className="flex items-center gap-1.5 text-[12px] font-black">
            <Keyboard size={14} className="text-primary" aria-hidden />
            میان‌برهای کیبورد دسکتاپ
          </p>
          <ul className="space-y-1.5 text-[11px] leading-5 text-muted-foreground">
            {DESKTOP_SHORTCUTS.map((s) => (
              <li key={s.label} className="flex items-center justify-between gap-2">
                <span>{s.label}</span>
                <span className="flex gap-1 font-en text-[11px] font-bold">
                  {s.keys.map((k) => (
                    <kbd key={k} className="rounded border bg-muted px-1.5 py-0.5">
                      {k}
                    </kbd>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </aside>
  );
}
