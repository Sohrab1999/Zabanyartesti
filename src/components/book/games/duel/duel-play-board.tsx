"use client";

import { useEffect, useState } from "react";
import { FlipVertical2, Keyboard, Trophy } from "lucide-react";
import type { QuizQuestionSeed } from "@/data/types";
import { cn } from "@/lib/utils";
import type { RoundOutcome } from "./engine";
import { DuelTugOfWarBar } from "./tug-of-war-bar";
import { DuelBotStatusBar } from "./duel-bot-status-bar";
import { DuelPlayerPad } from "./duel-player-pad";
import type { DuelBotPersona, DuelOpponentMode } from "./duel-bot-ai";

const P1_KEYS = ["1", "2", "3", "4"] as const;
const P2_KEYS = ["Q", "W", "E", "R"] as const;
const P1_CODE_MAP: Record<string, number> = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3 };
const P2_CODE_MAP: Record<string, number> = { KeyQ: 0, KeyW: 1, KeyE: 2, KeyR: 3, Digit7: 0, Digit8: 1, Digit9: 2, Digit0: 3 };

export interface DuelPlayBoardProps {
  q: QuizQuestionSeed; opponentMode: DuelOpponentMode; botPersona: DuelBotPersona; botStatusFa: string;
  name1: string; name2: string; wins1: number; wins2: number; streak1: number; streak2: number; rounds: number;
  p1Order: readonly number[]; p2Order: readonly number[]; p1Pick: number | null; p2Pick: number | null;
  result: RoundOutcome | null; onPick: (player: 0 | 1, displayIdx: number) => void;
}

export function DuelPlayBoard({
  q, opponentMode, botPersona, botStatusFa,
  name1, name2, wins1, wins2, streak1, streak2, rounds,
  p1Order, p2Order, p1Pick, p2Pick, result, onPick,
}: DuelPlayBoardProps) {
  const isBot = opponentMode === "bot";
  const [tabletop, setTabletop] = useState(false);

  useEffect(() => {
    if (result) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      const p1Idx = P1_CODE_MAP[e.code] ?? ["1", "2", "3", "4"].indexOf(e.key);
      if (p1Idx >= 0 && p1Idx < p1Order.length) { e.preventDefault(); onPick(0, p1Idx); return; }
      if (!isBot) {
        const p2Idx = P2_CODE_MAP[e.code] ?? ["q", "w", "e", "r"].indexOf(e.key.toLowerCase());
        if (p2Idx >= 0 && p2Idx < p2Order.length) { e.preventDefault(); onPick(1, p2Idx); }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isBot, onPick, p1Order.length, p2Order.length, result]);

  const roundBanner = result ? (
    <div
      role="status"
      className={cn(
        "flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11.5px] font-black sm:text-xs",
        result.winner === 0
          ? "border-emerald-500/40 bg-emerald-500/12 text-emerald-800 dark:text-emerald-200"
          : result.winner === 1
            ? "border-amber-500/40 bg-amber-500/12 text-amber-800 dark:text-amber-200"
            : "border-rose-500/35 bg-rose-500/10 text-rose-700 dark:text-rose-300",
      )}
    >
      <Trophy size={13} aria-hidden className="shrink-0" />
      <span>{result.winner === 0 ? `برندهٔ این دور: ${name1}` : result.winner === 1 ? `برندهٔ این دور: ${name2}` : "تساوی این دور — پاسخ درست مشخص شد"}</span>
    </div>
  ) : null;

  const controlsBar = !isBot && (
    <div className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-border/60 bg-muted/30 px-2.5 py-1 text-[11px]">
      <span className="hidden items-center gap-1.5 text-muted-foreground sm:inline-flex">
        <Keyboard size={13} aria-hidden />
        میان‌بر: {name1} <kbd className="rounded border bg-background px-1 font-mono">1-4</kbd> · {name2}{" "}
        <kbd className="rounded border bg-background px-1 font-mono">Q-W-E-R</kbd>
      </span>
      <span className="truncate text-[11px] font-medium text-muted-foreground sm:hidden">
        {tabletop ? "گوشی را بین دو نفر بگذارید" : "رقابت دو نفر روی یک صفحه"}
      </span>
      <button
        type="button"
        aria-pressed={tabletop}
        onClick={() => setTabletop((v) => !v)}
        className={cn(
          "inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-[11.5px] font-bold transition-colors",
          tabletop ? "border-amber-500/50 bg-amber-500/15 text-amber-800 dark:text-amber-300" : "border-border bg-background text-muted-foreground hover:text-foreground",
        )}
      >
        <FlipVertical2 size={14} aria-hidden />
        نمای روبه‌رو
      </button>
    </div>
  );

  const questionCard = (
    <div className={cn("rounded-xl border border-border/70 bg-muted/45", !isBot ? "px-3 py-2 sm:p-3.5" : "p-4")} role="group" aria-label="متن سؤال">
      <p dir="ltr" lang="en" className={cn("text-center font-bold text-foreground", !isBot ? "text-[13.5px] leading-5 sm:text-[15px] sm:leading-relaxed" : "text-[15px] leading-relaxed")}>
        {q.text}
      </p>
    </div>
  );

  const p1Pad = <DuelPlayerPad playerLabel={name1} q={q} order={p1Order} picked={p1Pick} result={result} keys={P1_KEYS} isBot={isBot} compactMobile={!isBot} onPick={(idx) => onPick(0, idx)} />;
  const p2Pad = !isBot && <DuelPlayerPad playerLabel={name2} q={q} order={p2Order} picked={p2Pick} result={result} keys={P2_KEYS} isBot={false} rotated={tabletop} compactMobile onPick={(idx) => onPick(1, idx)} />;

  return (
    <div dir="rtl" data-tabletop-layout={tabletop ? "true" : "false"} className={cn("min-w-0", isBot ? "mx-auto max-w-xl space-y-3" : "space-y-2 sm:space-y-3")}>
      {!tabletop && (
        <DuelTugOfWarBar
          compact={!isBot} name1={name1} name2={name2} wins1={wins1} wins2={wins2}
          streak1={streak1} streak2={streak2} totalRounds={rounds} isBot={false} botStatusFa=""
        />
      )}
      {isBot && <DuelBotStatusBar persona={botPersona} botWins={wins2} botPicked={p2Pick !== null} statusFa={botStatusFa} result={result} />}
      {!isBot && tabletop ? (
        <div className="space-y-2">
          {p2Pad}
          {controlsBar}
          {questionCard}
          {roundBanner}
          {p1Pad}
        </div>
      ) : (
        <>
          {controlsBar}
          {questionCard}
          {roundBanner}
          <div className={cn("grid min-w-0 grid-cols-1 gap-2 sm:gap-3", !isBot && "sm:grid-cols-2")}>
            {p1Pad}
            {p2Pad}
          </div>
        </>
      )}
    </div>
  );
}
