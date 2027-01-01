"use client";

/**
 * setup-panel — نمای راه‌اندازی دولایهٔ «مار و پله واژگانی» (فاز ۳.۲ و ۳.۳):
 * حذف تکرار تیتر، دکمهٔ «شروع سریع با تنظیمات قبلی» بالای کارت، کارت‌های سادهٔ انتخاب تخته و تایپوگرافی ≥۱۲px.
 */

import { type Dispatch, type SetStateAction, useMemo } from "react";
import { Bot, Play, RotateCcw, Trash2, Trophy, Users, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { TutorialOverlay } from "../kit/tutorial-overlay";
import { faNum, fmtTime } from "../shared";
import type { SnakesSavedSession } from "./autosave";
import { AUTHORED_BOARDS, generateSeededBoard, todayBoardSeed } from "./boards-catalog";
import type { DailySeededRecord } from "./daily-challenge";
import { SetupBoardPicker } from "./setup-board-picker";
import { SetupPlayersSection } from "./setup-players-section";
import { TUTORIAL_STEPS } from "./tutorial-steps";
import { ALL_LESSON, GAME_KEY, lessonLabel, type BoardDefinition, type BoardId, type BotPersona, type CatKey, type Mode } from "./types";

export { TUTORIAL_STEPS };

export interface SetupPanelProps {
  best: number | null; dailyBest?: DailySeededRecord | null; savedSession: SnakesSavedSession | null;
  boardId: BoardId; activeBoardTitle: string; mode: Mode; cat: CatKey;
  count: number; names: readonly string[]; botPersona: BotPersona;
  lesson: number; lessons: readonly number[]; poolCount: number; weakCount?: number; tutorialOpen: boolean;
  countFor: (lesson: number) => number;
  onSelectBoard: (id: BoardId) => void; onSelectMode: (mode: Mode) => void;
  onSelectCat: (cat: CatKey) => void; onSelectCount: (count: number) => void;
  onNamesChange: Dispatch<SetStateAction<string[]>>; onSelectBotPersona: (persona: BotPersona) => void;
  onSelectLesson: (lesson: number) => void; onStart: () => void;
  onResumeSavedSession: () => void; onDiscardSavedSession: () => void;
  onTutorialOpenChange: (open: boolean) => void;
}

const chipCls = (active: boolean) =>
  cn(
    "flex min-h-10 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
    active ? "border-primary bg-primary text-primary-foreground shadow-xs" : "text-muted-foreground hover:bg-muted",
  );

export function SetupPanel(p: SetupPanelProps) {
  const allBoards: BoardDefinition[] = useMemo(() => [...AUTHORED_BOARDS, generateSeededBoard(todayBoardSeed())], []);
  const updateName = (idx: number, val: string) => p.onNamesChange((prev) => prev.map((v, j) => (j === idx ? val : v)));
  const modeSummary = p.mode === "bot" ? "مقابل ربات" : `${faNum(p.count)} نفره روی یک دستگاه`;
  const scopeSummary = p.lesson === ALL_LESSON ? "کل بانک" : lessonLabel(p.lesson);

  return (
    <>
      <Card className="mx-auto max-w-2xl rise-in">
        <CardContent className="space-y-5 p-4 sm:p-6">
          <div className="flex flex-col gap-3 rounded-xl border border-primary/25 bg-primary/5 p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <p className="text-sm font-black text-foreground">آمادهٔ رقابت روی بورد «{p.activeBoardTitle}»</p>
              <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
                <span>{modeSummary}</span>
                <span aria-hidden>·</span>
                <span>{scopeSummary} ({faNum(p.poolCount)} سؤال)</span>
                {(p.weakCount ?? 0) > 0 && (
                  <>
                    <span aria-hidden>·</span>
                    <span className="font-bold text-primary" data-testid="setup-weak-focus">
                      اولویت روی {faNum(p.weakCount!)} واژهٔ ضعیف
                    </span>
                  </>
                )}
                {p.best !== null && (
                  <>
                    <span aria-hidden>·</span>
                    <span className="inline-flex items-center gap-1 font-bold text-amber-700 dark:text-amber-300">
                      <Trophy size={13} aria-hidden />
                      رکورد: {fmtTime(p.best)}
                    </span>
                  </>
                )}
              </div>
            </div>
            <Button
              type="button"
              size="default"
              className="min-h-11 shrink-0 gap-2 px-4 text-xs font-black sm:text-sm"
              onClick={p.onStart}
              data-testid="quick-start-btn"
            >
              <Zap size={15} aria-hidden />
              شروع سریع با تنظیمات قبلی
            </Button>
          </div>

          {p.savedSession && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-emerald-500/40 bg-emerald-500/10 p-3.5">
              <div className="space-y-0.5 text-xs">
                <p className="font-black text-emerald-700 dark:text-emerald-300">دور نیمه‌کاره ذخیره شده است!</p>
                <p className="text-xs text-muted-foreground tabular-nums">
                  نوبت سؤال {faNum(p.savedSession.qNum)} · زمان سپری‌شده: {fmtTime(p.savedSession.secs)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" className="min-h-10 gap-1.5 px-3 text-xs font-bold" onClick={p.onResumeSavedSession}>
                  <RotateCcw size={14} aria-hidden />
                  ادامهٔ دور قبلی
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="min-h-10 min-w-10 gap-1 px-2.5 text-xs"
                  onClick={p.onDiscardSavedSession}
                  aria-label="حذف دور ذخیره‌شده"
                >
                  <Trash2 size={14} aria-hidden />
                </Button>
              </div>
            </div>
          )}

          <SetupBoardPicker boards={allBoards} selectedId={p.boardId} dailyBest={p.dailyBest} onSelect={p.onSelectBoard} />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-2 text-sm font-bold">حالت بازی</p>
              <div className="flex flex-wrap gap-2" role="group" aria-label="انتخاب حالت بازی">
                <button type="button" onClick={() => p.onSelectMode("hotseat")} aria-pressed={p.mode === "hotseat"} className={chipCls(p.mode === "hotseat")}>
                  <Users size={14} aria-hidden />
                  روی یک دستگاه
                </button>
                <button type="button" onClick={() => p.onSelectMode("bot")} aria-pressed={p.mode === "bot"} className={chipCls(p.mode === "bot")}>
                  <Bot size={14} aria-hidden />
                  مقابل ربات
                </button>
              </div>
            </div>
            <div>
              <p className="mb-2 text-sm font-bold">دستهٔ سؤالات</p>
              <div className="flex flex-wrap gap-2">
                {([["all", "همه"], ["vocabulary", "واژگان"], ["grammar", "گرامر"]] as const).map(([key, label]) => (
                  <button key={key} type="button" aria-pressed={p.cat === key} onClick={() => p.onSelectCat(key)} className={chipCls(p.cat === key)}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <SetupPlayersSection
            mode={p.mode}
            count={p.count}
            names={p.names}
            botPersona={p.botPersona}
            chipCls={chipCls}
            onSelectCount={p.onSelectCount}
            onUpdateName={updateName}
            onSelectBotPersona={p.onSelectBotPersona}
          />

          <div>
            <p className="mb-2 text-sm font-bold">محدودهٔ سؤال‌ها</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" aria-pressed={p.lesson === ALL_LESSON} onClick={() => p.onSelectLesson(ALL_LESSON)} className={chipCls(p.lesson === ALL_LESSON)}>
                کل بانک ({faNum(p.countFor(ALL_LESSON))} سؤال)
              </button>
              {p.lessons.map((l) => (
                <button key={l} type="button" aria-pressed={p.lesson === l} onClick={() => p.onSelectLesson(l)} className={chipCls(p.lesson === l)}>
                  {lessonLabel(l)} ({faNum(p.countFor(l))})
                </button>
              ))}
            </div>
          </div>

          <Button size="lg" className="min-h-12 w-full gap-2 text-sm font-black sm:text-base" onClick={p.onStart}>
            <Play size={18} aria-hidden />
            شروع بازی در بورد «{p.activeBoardTitle}» ({faNum(p.poolCount)} سؤال)
          </Button>
        </CardContent>
      </Card>
      <TutorialOverlay game={GAME_KEY} steps={TUTORIAL_STEPS} open={p.tutorialOpen} onOpenChange={p.onTutorialOpenChange} />
    </>
  );
}
