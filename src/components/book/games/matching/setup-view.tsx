"use client";

import { Play, Puzzle, Sparkles, Star, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { faNum, fmtTime } from "../shared";
import { ALL_LESSONS, type MatchGameController } from "./use-match-game";

export function MatchSetupView({ g }: { g: MatchGameController }) {
  return (
    <Card className="mx-auto max-w-xl rise-in">
      <CardContent className="space-y-6 p-6">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
            <Puzzle size={22} />
          </span>
          <div>
            <h2 className="text-lg font-black">بازی تطبیق واژه‌ها</h2>
            <p className="text-xs text-muted-foreground">
              واژه انگلیسی و معنی فارسی را جفت کن — سریع‌تر از همه باش!
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/8 p-3 text-[11px] leading-5 text-muted-foreground">
          <Sparkles size={15} className="mt-0.5 shrink-0 text-amber-500" />
          <p>
            یک واژه از ستون انگلیسی و معنی درستش را از ستون فارسی انتخاب کن؛ هر جفت درست تلفظ پخش می‌شود و در حافظه SRS واژه‌ها ثبت می‌گردد.
          </p>
        </div>

        <div>
          <p className="mb-2 text-[13px] font-bold">کدام درس؟</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => g.setLesson(ALL_LESSONS)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-[12px] font-bold transition-all",
                g.lesson === ALL_LESSONS
                  ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/25"
                  : "text-muted-foreground hover:bg-muted",
              )}
            >
              کل کتاب ({faNum(g.data.vocab.all.length)} واژه)
            </button>
            {g.data.vocab.lessons
              .filter((l) => l.lesson > 0)
              .map((l) => (
                <button
                  key={l.lesson}
                  type="button"
                  onClick={() => g.setLesson(l.lesson)}
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 text-[12px] font-bold transition-all",
                    g.lesson === l.lesson
                      ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/25"
                      : "text-muted-foreground hover:bg-muted",
                  )}
                >
                  {l.label}
                </button>
              ))}
          </div>
        </div>

        <div>
          <p className="mb-2 text-[13px] font-bold">چند جفت؟</p>
          <div className="flex flex-wrap gap-2">
            {[4, 6, 8].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => g.setPairCount(n)}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-[12px] font-bold transition-all",
                  g.pairCount === n
                    ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/25"
                    : "text-muted-foreground hover:bg-muted",
                )}
              >
                {faNum(n)} جفت
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={g.starredOnly}
          onClick={() => g.setStarredOnly((v) => !v)}
          className={cn(
            "flex w-full items-center gap-3 rounded-2xl border p-3.5 text-right transition-all",
            g.starredOnly
              ? "border-yellow-500/50 bg-yellow-500/10 shadow-sm"
              : "border-border bg-card hover:bg-muted/60",
          )}
        >
          <span
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
              g.starredOnly
                ? "bg-yellow-500/20 text-yellow-600 dark:text-yellow-400"
                : "bg-muted text-muted-foreground",
            )}
          >
            <Star size={18} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-2 text-[13px] font-black">
              فقط ستاره‌دارها
              {g.starredOnly && (
                <Badge className="border-yellow-500/40 bg-yellow-500/15 text-[10px] text-yellow-700 dark:text-yellow-300">
                  فعال
                </Badge>
              )}
            </span>
            <span className="mt-0.5 block text-[11px] text-muted-foreground">
              بازی فقط با {faNum(g.starredCount)} واژه ستاره‌دارِ تو ساخته می‌شود.
            </span>
          </span>
          <span
            className={cn(
              "relative h-6 w-11 shrink-0 rounded-full transition-colors",
              g.starredOnly ? "bg-yellow-500" : "bg-muted-foreground/25",
            )}
          >
            <span
              className={cn(
                "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all",
                g.starredOnly ? "right-0.5" : "right-[22px]",
              )}
            />
          </span>
        </button>

        {g.best !== null && (
          <Badge variant="outline" className="gap-1.5 border-amber-500/40 text-amber-600 dark:text-amber-400">
            <Trophy size={12} />
            بهترین رکورد این حالت: {fmtTime(g.best)}
          </Badge>
        )}

        <Button size="lg" className="h-12 w-full gap-2 text-base" onClick={g.start}>
          <Play size={18} />
          شروع بازی
        </Button>
      </CardContent>
    </Card>
  );
}
