"use client";

import { Bot, Swords, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { faNum } from "@/lib/utils";
import { ROUNDS, type CatKey } from "./engine";
import { DuelModeSelector } from "./tug-of-war-bar";
import { DuelConfigChips } from "./duel-config-chips";
import type { DuelBotPersona, DuelOpponentMode } from "./duel-bot-ai";

export interface DuelSetupViewProps {
  best: number | null;
  opponentMode: DuelOpponentMode;
  onModeChange: (m: DuelOpponentMode) => void;
  botPersona: DuelBotPersona;
  onPersonaChange: (p: DuelBotPersona) => void;
  p1Name: string;
  onP1NameChange: (v: string) => void;
  p2Name: string;
  onP2NameChange: (v: string) => void;
  name2: string;
  lesson: number;
  onLessonChange: (l: number) => void;
  lessons: readonly number[];
  countFor: (l: number) => number;
  cat: CatKey;
  onCatChange: (c: CatKey) => void;
  rounds: number;
  onRoundsChange: (r: number) => void;
  onStart: () => void;
}

export function DuelSetupView({
  best, opponentMode, onModeChange, botPersona, onPersonaChange,
  p1Name, onP1NameChange, p2Name, onP2NameChange, name2,
  lesson, onLessonChange, lessons, countFor, cat, onCatChange,
  rounds, onRoundsChange, onStart,
}: DuelSetupViewProps) {
  return (
    <Card dir="rtl" className="mx-auto max-w-xl border-primary/20">
      <CardContent className="space-y-4 p-5">
        <div className="flex min-w-0 items-center justify-between gap-2">
          <h3 className="flex min-w-0 items-center gap-2 text-base font-bold">
            <Swords className="h-5 w-5 shrink-0 text-emerald-500" aria-hidden />
            <span className="truncate">دوئل دونفره (روی یک دستگاه)</span>
          </h3>
          {best !== null && (
            <span className="shrink-0 rounded-md bg-amber-500/10 px-2.5 py-1 text-xs font-bold text-amber-600 dark:text-amber-400">
              رکورد: {faNum(best)} برد
            </span>
          )}
        </div>

        <DuelModeSelector
          mode={opponentMode}
          onModeChange={onModeChange}
          persona={botPersona}
          onPersonaChange={onPersonaChange}
        />

        <div className="grid min-w-0 grid-cols-2 gap-2.5">
          <Input
            value={p1Name}
            onChange={(e) => onP1NameChange(e.target.value)}
            placeholder="نام بازیکن ۱"
            aria-label="نام بازیکن ۱"
            className="min-h-11 min-w-0"
          />
          {opponentMode === "human" ? (
            <Input
              value={p2Name}
              onChange={(e) => onP2NameChange(e.target.value)}
              placeholder="نام بازیکن ۲"
              aria-label="نام بازیکن ۲"
              className="min-h-11 min-w-0"
            />
          ) : (
            <div className="flex min-h-11 min-w-0 items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/5 px-3 text-xs font-bold text-emerald-700 dark:text-emerald-300">
              <Bot className="h-4 w-4 shrink-0" aria-hidden />
              <span className="truncate">حریف: {name2}</span>
            </div>
          )}
        </div>

        <DuelConfigChips
          lesson={lesson}
          onLessonChange={onLessonChange}
          lessons={lessons}
          countFor={countFor}
          cat={cat}
          onCatChange={onCatChange}
          rounds={rounds}
          onRoundsChange={onRoundsChange}
          roundOptions={ROUNDS}
          roundUnit="دور"
        />

        <Button type="button" className="min-h-11 w-full gap-2" onClick={onStart}>
          {opponentMode === "bot" ? <Bot className="h-4 w-4" aria-hidden /> : <Users className="h-4 w-4" aria-hidden />}
          شروع مسابقه دوئل
        </Button>
      </CardContent>
    </Card>
  );
}
