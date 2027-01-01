"use client";

import { AlertTriangle, Info } from "lucide-react";
import {
  formatCountabilityLabelFa,
  formatCountabilityShortFa,
  formatRegisterLabelFa,
  getPedagogicalNote,
} from "@/lib/dictionary/pedagogical-notes";
import type { DictCountability, DictRegister } from "@/lib/dictionary/types";
import { cn } from "@/lib/utils";

export function CountabilityBadge({ countability }: { countability: DictCountability }) {
  const isUncountable = countability === "U";
  return (
    <span
      title={formatCountabilityLabelFa(countability)}
      aria-label={formatCountabilityLabelFa(countability)}
      className={cn(
        "inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] font-bold",
        isUncountable
          ? "border-sky-500/35 bg-sky-500/10 text-sky-800 dark:border-sky-400/35 dark:bg-sky-400/12 dark:text-sky-200"
          : "border-border/80 bg-muted/55 text-muted-foreground dark:bg-muted/40",
      )}
    >
      <span>{formatCountabilityShortFa(countability)}</span>
      <span dir="ltr" className="font-en text-[11px] opacity-85">({countability})</span>
    </span>
  );
}

export function RegisterBadge({ register }: { register: DictRegister }) {
  return (
    <span className="inline-flex items-center rounded-md border border-border/80 bg-muted/50 px-1.5 py-0.5 text-[11px] font-semibold text-muted-foreground dark:bg-muted/40">
      {formatRegisterLabelFa(register)}
    </span>
  );
}

export function GrammarPatternChip({ pattern }: { pattern: string }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-[11.5px]">
      <span className="font-semibold text-muted-foreground">ساختار:</span>
      <code
        dir="ltr"
        className="rounded-md border border-primary/25 bg-primary/8 px-1.5 py-0.5 font-en text-[11.5px] font-semibold text-primary dark:border-primary/35 dark:bg-primary/15"
      >
        {pattern}
      </code>
    </div>
  );
}

export function PedagogicalTipsBox({
  usageNoteFa,
  commonMistakeFa,
  compact = false,
}: {
  usageNoteFa?: string;
  commonMistakeFa?: string;
  compact?: boolean;
}) {
  if (!usageNoteFa && !commonMistakeFa) return null;
  return (
    <div className={cn("space-y-1.5 rounded-md border border-border/70 bg-muted/30 text-[11.5px] leading-relaxed dark:bg-muted/20", compact ? "px-2 py-1.5" : "px-2.5 py-2")}>
      {usageNoteFa && (
        <p className="flex items-start gap-1.5 text-foreground/90">
          <Info size={13} className="mt-0.5 shrink-0 text-primary" aria-hidden />
          <span>{usageNoteFa}</span>
        </p>
      )}
      {commonMistakeFa && (
        <p className="flex items-start gap-1.5 rounded-md border border-amber-500/25 bg-amber-500/8 px-2 py-1 font-medium text-amber-900 dark:border-amber-400/25 dark:bg-amber-400/10 dark:text-amber-200">
          <AlertTriangle size={13} className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden />
          <span>
            <strong className="font-bold">اشتباه رایج: </strong>
            {commonMistakeFa}
          </span>
        </p>
      )}
    </div>
  );
}

/** نوار فشردهٔ نکات آموزشی فارسی‌زبانان (شمارش‌پذیری، لحن، الگوی گرامری و اشتباه رایج) در پاپ‌آپ خواندن متن */
export function LookupPedagogicalStrip({ word }: { word: string }) {
  const note = getPedagogicalNote(word);
  if (!note) return null;
  const hasBadges = Boolean(note.countability || note.register);
  return (
    <div className="space-y-1.5 rounded-md border border-border/70 bg-card/70 p-2 dark:bg-card/50" aria-label="نکات کاربردی و گرامری واژه">
      {(hasBadges || note.pattern) && (
        <div className="flex flex-wrap items-center gap-1.5">
          {note.countability && <CountabilityBadge countability={note.countability} />}
          {note.register && <RegisterBadge register={note.register} />}
          {note.pattern && <GrammarPatternChip pattern={note.pattern} />}
        </div>
      )}
      <PedagogicalTipsBox usageNoteFa={note.usageNoteFa} commonMistakeFa={note.commonMistakeFa} compact />
    </div>
  );
}
