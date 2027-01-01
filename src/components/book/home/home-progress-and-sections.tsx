"use client";

import {
  Check, ClipboardList, Flame, ListOrdered, Quote, RefreshCw, Sparkles, Target, TrendingUp, Trophy, Volume2,
} from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, Tooltip as ChartTooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useBookData } from "@/lib/book-context";
import { faNum } from "@/lib/utils";
import type { VocabEntry } from "@/data/types";
import type { ViewId } from "../app-header";
import { SpeakButton } from "../speak-button";
import type { AttemptStats, ChartPoint, FeatureCardItem } from "./home-hero-and-goal";
import { slicePreviewChapters } from "./home-bookshelf-helpers";

export function HomeProgressAndWordRow({
  learned, learnedPct, stats, chart, wordOfDay, onNavigate,
  onNextWord, isWordLearned = false, onToggleWordLearned,
}: {
  learned: number;
  learnedPct: number;
  stats: AttemptStats | null;
  chart: ChartPoint[];
  wordOfDay: VocabEntry;
  onNavigate: (v: ViewId) => void;
  onNextWord?: () => void;
  isWordLearned?: boolean;
  onToggleWordLearned?: () => void;
}) {
  const data = useBookData();
  return (
    <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <Card className="rise-in lg:col-span-7">
        <CardContent className="space-y-4 p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-sm font-bold"><Flame size={16} className="text-orange-500" /> پیشرفت من</h2>
            <span className="text-xs font-medium text-muted-foreground tabular-nums">
              {faNum(learned)} از {faNum(data.stats.words)} واژه
            </span>
          </div>
          <Progress value={learnedPct} className="h-2.5" />
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-muted/60 p-3">
              <Trophy size={16} className="mx-auto text-amber-500" />
              <p className="mt-1.5 text-lg font-black leading-none tabular-nums">{stats ? `${faNum(stats.best)}٪` : "—"}</p>
              <p className="mt-1 text-[10px] text-muted-foreground">بهترین رکورد آزمون</p>
            </div>
            <div className="rounded-xl bg-muted/60 p-3">
              <Target size={16} className="mx-auto text-primary" />
              <p className="mt-1.5 text-lg font-black leading-none tabular-nums">{stats ? `${faNum(stats.accuracy)}٪` : "—"}</p>
              <p className="mt-1 text-[10px] text-muted-foreground">دقت کل پاسخ‌ها</p>
            </div>
            <div className="rounded-xl bg-muted/60 p-3">
              <ClipboardList size={16} className="mx-auto text-teal-500" />
              <p className="mt-1.5 text-lg font-black leading-none tabular-nums">{stats ? faNum(stats.attempts) : "۰"}</p>
              <p className="mt-1 text-[10px] text-muted-foreground">آزمون برگزارشده</p>
            </div>
          </div>
          <Button variant="outline" size="sm" className="w-full" onClick={() => onNavigate("vocab")}>ادامه یادگیری واژه‌ها</Button>
          {chart.length >= 2 && (
            <div className="rounded-xl border bg-card/60 p-3">
              <p className="mb-1 flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground">
                <TrendingUp size={12} className="text-primary" /> روند دقت {faNum(chart.length)} آزمون آخر (٪)
              </p>
              <div className="h-28" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chart} margin={{ top: 4, right: 4, bottom: 0, left: -22 }}>
                    <defs>
                      <linearGradient id="acc" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10b981" stopOpacity={0.45} />
                        <stop offset="100%" stopColor="#10b981" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="idx" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
                    <ChartTooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12, fontFamily: "inherit" }} formatter={(v: number) => [`${faNum(v)}٪`, "دقت"]} labelFormatter={(l: number) => `آزمون ${faNum(l)}`} />
                    <Area type="monotone" dataKey="accuracy" stroke="#10b981" strokeWidth={2.5} fill="url(#acc)" dot={{ r: 3, fill: "#10b981" }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="rise-in rise-in-1 flex flex-col justify-between border-primary/25 bg-gradient-to-bl from-primary/8 to-transparent lg:col-span-5">
        <CardContent className="flex h-full flex-col justify-between space-y-3 p-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-sm font-bold"><Sparkles size={16} className="text-amber-500" /> واژه‌ی امروز</h2>
              <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                <span>{wordOfDay.lessonLabel}</span>
                {onNextWord && (
                  <button type="button" onClick={onNextWord} className="inline-flex items-center gap-1 font-bold text-primary hover:underline" title="نمایش واژه بعدی">
                    <RefreshCw size={11} /> بعدی
                  </button>
                )}
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border bg-background/60 p-4">
              <SpeakButton text={wordOfDay.word} size="lg" />
              <div className="min-w-0 flex-1">
                <p dir="ltr" className="font-en truncate text-2xl font-black text-primary">{wordOfDay.word}</p>
                <p className="mt-0.5 truncate text-sm text-muted-foreground">{wordOfDay.meaning}</p>
              </div>
            </div>
            {wordOfDay.example ? (
              <p dir="ltr" className="font-en rounded-xl border border-primary/15 bg-primary/5 px-3 py-2 text-xs italic leading-5 text-foreground/85">&ldquo;{wordOfDay.example}&rdquo;</p>
            ) : (
              <p className="text-[11.5px] leading-6 text-muted-foreground">هر روز یک واژه از {faNum(data.stats.words)} واژه کتاب را بشناس. روی دکمه بلندگو بزن تا تلفظش را بشنوی.</p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {onToggleWordLearned && (
              <Button type="button" variant={isWordLearned ? "secondary" : "outline"} size="sm" className="flex-1 gap-1.5" onClick={onToggleWordLearned}>
                <Check size={14} /> {isWordLearned ? "یاد گرفته شد" : "یاد گرفتم"}
              </Button>
            )}
            <Button variant="secondary" size="sm" className="flex-1" onClick={() => onNavigate("flashcards")}>مرور با فلش‌کارت</Button>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}

export function HomeFeatureGrid({ featureCards, onNavigate }: { featureCards: FeatureCardItem[]; onNavigate: (v: ViewId) => void }) {
  return (
    <section className="space-y-3">
      <h2 className="flex items-center gap-2 text-lg font-black"><Volume2 size={18} className="text-primary" /> بخش‌های کتاب وب</h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {featureCards.map((f, i) => (
          <button key={f.view} type="button" onClick={() => onNavigate(f.view)} className={`rise-in rise-in-${(i % 4) + 1} group rounded-2xl border bg-card p-4 text-right transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}>
            <div className="flex items-center justify-between gap-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground"><f.icon size={20} /></span>
              {f.stat && <span className="text-[11px] font-semibold text-muted-foreground tabular-nums">{f.stat}</span>}
            </div>
            <h3 className="mt-3 font-bold">{f.title}</h3>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">{f.desc}</p>
          </button>
        ))}
      </div>
    </section>
  );
}

export function HomeQuoteAndChapters({ onNavigate }: { onNavigate: (v: ViewId) => void }) {
  const data = useBookData();
  const { visible: previewChapters, hiddenCount } = slicePreviewChapters(data.chapters, 5);
  return (
    <>
      <section>
        <Card className="border-accent/40 bg-accent/30">
          <CardContent className="space-y-3 p-6 text-center">
            <Quote size={22} className="mx-auto text-accent-foreground/60" />
            <p dir="ltr" className="font-en mx-auto max-w-xl text-sm font-semibold leading-7 sm:text-[15px]">Failure is a part of life. If you don&apos;t fail, you won&apos;t learn. If you don&apos;t learn, you will never succeed.</p>
            <p className="text-xs leading-5 text-muted-foreground">شکست بخشی از زندگی است؛ اگر شکست نخوری یاد نمی‌گیری و اگر یاد نگیری هرگز موفق نمی‌شوی.</p>
            <p className="text-[11px] font-bold text-accent-foreground">— پیام آغازین کتاب</p>
          </CardContent>
        </Card>
      </section>
      <section className="space-y-3">
        {hiddenCount > 0 && (
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-muted-foreground tabular-nums">پیش‌نمایش فصل‌ها ({faNum(previewChapters.length)} از {faNum(data.chapters.length)})</p>
            <Button variant="ghost" size="sm" className="h-8 gap-1.5 text-xs font-bold text-primary" onClick={() => onNavigate("contents")}>
              <ListOrdered size={14} /> مشاهده همهٔ فصل‌ها ({faNum(data.chapters.length)} فصل)
            </Button>
          </div>
        )}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
          {previewChapters.map((ch) => (
            <button key={ch.id} type="button" onClick={() => onNavigate("contents")} className="rounded-2xl border bg-card p-4 text-right transition-all hover:border-primary/40 hover:shadow-lg">
              <p className="text-[10px] font-bold text-primary">{ch.number}</p>
              <p dir="ltr" className="font-en mt-1 truncate text-[13px] font-bold">{ch.title}</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">{ch.titleFa}</p>
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
