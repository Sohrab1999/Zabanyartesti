"use client";

import { useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, Headphones, MessagesSquare, PartyPopper, Play, Sparkles, Target, ThumbsUp, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { faNum } from "@/components/book/games/shared";
import type { Conversation } from "@/data/types";
import { scenarioScoreKey } from "../speaking-prefs";
import { speakerNamesByParity, summarizeRoleplayResults, type LineResult, type Role } from "./roleplay-engine";

export function RoleplayPickView({
  conversations, completedIds = [], scenarioScores = {}, onSelectConversation,
}: { conversations: Conversation[]; completedIds?: string[]; scenarioScores?: Record<string, number>; onSelectConversation: (c: Conversation) => void; }) {
  const [lessonFilter, setLessonFilter] = useState<number | "all">("all");
  const lessons = useMemo(() => Array.from(new Set(conversations.map((c) => c.lesson))).sort((a, b) => a - b), [conversations]);
  const filtered = useMemo(() => (lessonFilter === "all" ? conversations : conversations.filter((c) => c.lesson === lessonFilter)), [conversations, lessonFilter]);
  const completedSet = useMemo(() => new Set(completedIds), [completedIds]);

  return (
    <div className="mx-auto max-w-2xl space-y-4 rise-in xl:max-w-3xl">
      {lessons.length > 1 && (
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="فیلتر درس مکالمات">
          <button
            type="button" onClick={() => setLessonFilter("all")} aria-pressed={lessonFilter === "all"}
            className={cn("whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors", lessonFilter === "all" ? "bg-primary text-primary-foreground shadow-sm" : "bg-muted text-muted-foreground hover:text-foreground")}
          >
            همه ({faNum(conversations.length)})
          </button>
          {lessons.map((l) => (
            <button
              key={l} type="button" onClick={() => setLessonFilter(l)} aria-pressed={lessonFilter === l}
              className={cn("whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors", lessonFilter === l ? "bg-primary text-primary-foreground shadow-sm" : "bg-muted text-muted-foreground hover:text-foreground")}
            >
              درس {faNum(l)}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <Card><CardContent className="p-6 text-center text-[13px] text-muted-foreground">در این کتاب مکالمه‌ای ثبت نشده است.</CardContent></Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {filtered.map((cv) => {
            const done = completedSet.has(cv.id);
            const best = scenarioScores[scenarioScoreKey("roleplay", cv.id)];
            return (
              <button
                key={cv.id} type="button" onClick={() => onSelectConversation(cv)}
                className={cn("rounded-2xl border bg-card/60 p-4 text-right shadow-sm transition-all hover:border-primary/50 hover:bg-muted/40 active:scale-[0.99]", done && "border-emerald-500/35")}
              >
                <h3 className="text-[14px] font-black leading-6 text-foreground">{cv.titleFa}</h3>
                <p dir="ltr" className="font-en mt-0.5 text-left text-[11px] text-muted-foreground">{cv.title}</p>
                <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] tabular-nums text-muted-foreground">
                  <span>درس {faNum(cv.lesson)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{faNum(cv.lines.length)} خط مکالمه</span>
                  {done && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 size={12} aria-hidden /> تمرین‌شده
                      </span>
                      {typeof best === "number" && (<><span aria-hidden="true">·</span><span className="font-bold text-foreground">بهترین دقت: {faNum(best)}٪</span></>)}
                    </>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function RoleplayRoleView({
  conversation, onBackToPick, onStartWith,
}: {
  conversation: Conversation;
  onBackToPick: () => void;
  onStartWith: (role: Role) => void;
}) {
  const countA = conversation.lines.filter((_, i) => i % 2 === 0).length;
  const countB = conversation.lines.length - countA;
  const roleCards: { role: Role; title: string; names: string; hint: string; boxCls: string; textCls: string; btnCls: string }[] = [
    { role: "A", title: "نقش A — شروع‌کننده", names: speakerNamesByParity(conversation.lines, 0), hint: `${faNum(countA)} خط — مکالمه را تو شروع می‌کنی`, boxCls: "border-emerald-500/30 bg-emerald-500/5", textCls: "text-emerald-700 dark:text-emerald-400", btnCls: "bg-emerald-600 text-white hover:bg-emerald-700" },
    { role: "B", title: "نقش B — پاسخ‌دهنده", names: speakerNamesByParity(conversation.lines, 1), hint: `${faNum(countB)} خط — بعد از نقش اول حرف می‌زنی`, boxCls: "border-amber-500/30 bg-amber-500/5", textCls: "text-amber-700 dark:text-amber-400", btnCls: "bg-amber-600 text-white hover:bg-amber-700" },
  ];

  return (
    <Card className="mx-auto max-w-xl rise-in xl:max-w-2xl">
      <CardContent className="space-y-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="flex items-center gap-2 text-base font-black">
              <MessagesSquare size={17} className="shrink-0 text-primary" aria-hidden /> {conversation.titleFa}
            </h2>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-muted-foreground">
              <span dir="ltr" className="font-en">{conversation.title}</span>
              <span aria-hidden="true">·</span>
              <span>درس {faNum(conversation.lesson)}</span>
            </div>
          </div>
          <Button variant="ghost" size="sm" className="min-h-11 gap-1.5 text-xs text-muted-foreground" onClick={onBackToPick}>
            <ArrowRight size={14} aria-hidden /> تغییر مکالمه
          </Button>
        </div>

        {conversation.intro && (
          <div className="rounded-xl bg-muted/50 p-3">
            <p dir="ltr" className="font-en text-left text-xs leading-6">{conversation.intro.en}</p>
            <p className="mt-1 text-xs leading-6 text-muted-foreground">{conversation.intro.fa}</p>
          </div>
        )}

        <p className="text-[13px] font-bold">کدام نقش را می‌گیری؟</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {roleCards.map((rc) => (
            <div key={rc.role} className={cn("space-y-2.5 rounded-2xl border p-4", rc.boxCls)}>
              <p className={cn("text-[11px] font-bold", rc.textCls)}>{rc.title}</p>
              <p dir="ltr" className={cn("font-en text-left text-[15px] font-black", rc.textCls)}>{rc.names}</p>
              <p className="text-[11px] leading-5 tabular-nums text-muted-foreground">{rc.hint}</p>
              <Button className={cn("min-h-11 w-full gap-2", rc.btnCls)} onClick={() => onStartWith(rc.role)}>
                <Play size={15} aria-hidden /> شروع مکالمه
              </Button>
            </div>
          ))}
        </div>

        <Button variant="outline" className="min-h-11 w-full gap-2" onClick={() => onStartWith("listen")}>
          <Headphones size={15} aria-hidden /> فقط گوش بده
        </Button>
        <p className="text-center text-[11px] leading-5 text-muted-foreground">در حالت گوش دادن کل مکالمه با صدا پخش می‌شود تا نقش‌ها را بفهمی.</p>
      </CardContent>
    </Card>
  );
}

export function RoleplayDoneView({
  conversation, role, results, onPickRoleAgain, onBackToPick,
}: {
  conversation: Conversation | null;
  role: Role;
  results: (LineResult | null)[];
  onPickRoleAgain: () => void;
  onBackToPick: () => void;
}) {
  const summary = summarizeRoleplayResults(conversation?.lines.length ?? 0, role, results);
  const stats = [
    { icon: Target, cls: "text-emerald-500", value: summary.avg === null ? "—" : `${faNum(summary.avg)}٪`, label: "دقت میانگین" },
    { icon: Sparkles, cls: "text-amber-500", value: faNum(summary.greatCount), label: "عالی" },
    { icon: ThumbsUp, cls: "text-teal-500", value: faNum(summary.goodCount), label: "خوب" },
  ];

  return (
    <Card className="mx-auto max-w-xl rise-in border-amber-500/30 xl:max-w-2xl">
      <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400"><PartyPopper size={30} /></span>
        <div>
          <h2 className="text-xl font-black">{summary.isListen ? "گوش دادی، آفرین!" : "مکالمه تمام شد!"}</h2>
          {conversation && <p className="mt-1 text-xs text-muted-foreground">{conversation.titleFa}</p>}
        </div>

        {!summary.isListen && summary.scoredCount > 0 && (
          <div className="grid w-full grid-cols-3 gap-2 tabular-nums">
            {stats.map(({ icon: Icon, cls, value, label }) => (
              <div key={label} className="rounded-xl bg-muted/60 p-3">
                <Icon size={16} className={cn("mx-auto", cls)} aria-hidden />
                <p className="mt-1.5 text-lg font-black leading-none">{value}</p>
                <p className="mt-1 text-[11px] text-muted-foreground">{label}</p>
              </div>
            ))}
          </div>
        )}

        <p className="text-xs leading-6 text-muted-foreground">
          {summary.isListen ? "کل مکالمه را با دقت گوش دادی — حالا یکی از نقش‌ها را بگیر و خودت ادامه بده!" : summary.skipped > 0 ? `${faNum(summary.skipped)} خط را رد کردی — دفعهٔ بعد بگو تا نمره بگیری!` : "همهٔ خطوط نقشت را گفتی — با تکرار، دقت را تا عالی بالا ببر!"}
        </p>

        <div className="flex flex-wrap justify-center gap-2">
          {summary.isListen && <Button className="min-h-11 gap-1.5" onClick={onPickRoleAgain}><Users size={15} aria-hidden /> حالا نقش بگیر</Button>}
          <Button variant={summary.isListen ? "outline" : "default"} className="min-h-11 gap-1.5" onClick={onBackToPick}><MessagesSquare size={15} aria-hidden /> مکالمه دیگر</Button>
        </div>
      </CardContent>
    </Card>
  );
}
