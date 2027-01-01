"use client";

import { createElement, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import { isRecordingSupported } from "@/lib/asr-client";
import { scoreLabel, similarityScore } from "@/lib/similarity";
import { faNum } from "@/components/book/games/shared";

import { onceEnd, toneCls } from "@/lib/speaking-audio-utils";

export { onceEnd, toneCls };

export type MicPhase = "idle" | "recording" | "processing";
export type Tone = "great" | "good" | "try";

export interface EvalResult {
  said: string;
  score: number;
  label: string;
  tone: Tone;
}

export const TONE_STYLES: Record<Tone, { ring: string; text: string }> = {
  great: { ring: "stroke-emerald-500", text: "text-emerald-600 dark:text-emerald-400" },
  good: { ring: "stroke-amber-500", text: "text-amber-600 dark:text-amber-400" },
  try: { ring: "stroke-amber-600", text: "text-amber-700 dark:text-amber-400" },
};

export function evalPronunciation(target: string, said: string): EvalResult {
  const score = similarityScore(target, said);
  const { label, tone } = scoreLabel(score);
  return { said, score, label, tone };
}

let supportCache: boolean | null = null;
function readRecordingSupport(): boolean {
  if (supportCache === null) supportCache = isRecordingSupported();
  return supportCache;
}
function subscribeSupportNever(): () => void {
  return () => {};
}
const SUPPORT_SERVER = true;

export function useRecordingSupported(): boolean {
  return useSyncExternalStore(subscribeSupportNever, readRecordingSupport, () => SUPPORT_SERVER);
}

export function ScoreRing({ score, tone }: { score: number; tone: Tone }) {
  const R = 34;
  const C = 2 * Math.PI * R;
  const safe = Math.min(100, Math.max(0, score));
  const offset = C - (safe / 100) * C;
  return createElement(
    "div",
    {
      className: "relative h-24 w-24 shrink-0",
      role: "img",
      "aria-label": `نمرهٔ تلفظ: ${faNum(safe)} از ۱۰۰`,
    },
    createElement(
      "svg",
      { viewBox: "0 0 80 80", className: "h-full w-full -rotate-90", "aria-hidden": true },
      createElement("circle", {
        cx: "40",
        cy: "40",
        r: R,
        fill: "none",
        strokeWidth: "7",
        className: "stroke-muted",
      }),
      createElement("circle", {
        cx: "40",
        cy: "40",
        r: R,
        fill: "none",
        strokeWidth: "7",
        strokeLinecap: "round",
        strokeDasharray: C,
        strokeDashoffset: offset,
        className: cn("transition-[stroke-dashoffset] duration-700 ease-out", TONE_STYLES[tone].ring),
      }),
    ),
    createElement(
      "div",
      { className: "absolute inset-0 flex items-center justify-center" },
      createElement(
        "span",
        { className: cn("text-2xl font-black tabular-nums", TONE_STYLES[tone].text) },
        faNum(safe),
      ),
    ),
  );
}
