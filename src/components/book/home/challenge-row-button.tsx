"use client";

import type { ComponentType } from "react";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { faNum } from "@/lib/utils";

const TONE_STYLES = {
  amber: {
    card: "border-amber-500/35 hover:border-amber-500/60 hover:bg-amber-500/5",
    chip: "bg-amber-500/12 text-amber-600 dark:text-amber-400",
    cta: "text-amber-700 dark:text-amber-300",
  },
  violet: {
    card: "border-violet-500/35 hover:border-violet-500/60 hover:bg-violet-500/5",
    chip: "bg-violet-500/12 text-violet-600 dark:text-violet-400",
    cta: "text-violet-700 dark:text-violet-300",
  },
} as const;

export function ChallengeRowButton({
  title, meta, subtitle, done, bestPct, tone, icon: Icon, onClick,
}: {
  title: string;
  meta: string;
  subtitle: string;
  done: boolean;
  bestPct: number | null;
  tone: "amber" | "violet";
  icon: ComponentType<{ size?: number | string; "aria-hidden"?: boolean }>;
  onClick: () => void;
}) {
  const styles = TONE_STYLES[tone];
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rise-in group flex min-h-14 w-full min-w-0 max-w-full items-center gap-3.5 overflow-hidden rounded-2xl border bg-card p-3.5 text-right transition-colors ${styles.card}`}
    >
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${styles.chip}`}>
        <Icon size={19} aria-hidden />
      </span>
      <span className="min-w-0 flex-1 space-y-0.5">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-bold text-foreground sm:text-[13px]">
          <span>{title}</span>
          <span className="font-medium text-muted-foreground tabular-nums">{meta}</span>
          {done && (
            <span className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
              <CheckCircle2 size={12} aria-hidden /> {faNum(bestPct ?? 0)}٪
            </span>
          )}
        </span>
        <span className="block truncate text-[11.5px] text-muted-foreground tabular-nums">{subtitle}</span>
      </span>
      <span className={`flex shrink-0 items-center gap-1 text-xs font-bold ${styles.cta}`}>
        {done ? "دوباره" : "شروع"}
        <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-0.5" aria-hidden />
      </span>
    </button>
  );
}
