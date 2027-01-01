"use client";

import { useMemo } from "react";
import { Layers } from "lucide-react";
import {
  parseGrammarFormula,
  type FormulaSlotRole,
} from "@/lib/grammar-presentation/formula-parser";
import { cn } from "@/lib/utils";
import { GrammarRichText } from "./grammar-rich-text";

const ROLE_SURFACE: Record<FormulaSlotRole, string> = {
  condition:
    "border-sky-500/35 bg-sky-500/10 text-sky-950 dark:border-sky-400/35 dark:bg-sky-400/12 dark:text-sky-100",
  subject:
    "border-border bg-background text-foreground",
  auxiliary:
    "border-indigo-500/35 bg-indigo-500/10 text-indigo-950 dark:border-indigo-400/35 dark:bg-indigo-400/12 dark:text-indigo-100",
  verb:
    "border-emerald-500/35 bg-emerald-500/10 text-emerald-950 dark:border-emerald-400/35 dark:bg-emerald-400/12 dark:text-emerald-100",
  object:
    "border-teal-500/35 bg-teal-500/10 text-teal-950 dark:border-teal-400/35 dark:bg-teal-400/12 dark:text-teal-100",
  adverb:
    "border-amber-500/35 bg-amber-500/10 text-amber-950 dark:border-amber-400/35 dark:bg-amber-400/12 dark:text-amber-100",
  neutral:
    "border-border/80 bg-muted/50 text-foreground",
};

/**
 * کارت معماری فرمول (کدگذاری دوگانه):
 * فرمول‌های متنی را به جایگاه‌های نقش دستوری با رنگ‌بندی معنایی ثابت و بدون سرریز افقی تبدیل می‌کند.
 */
export function GrammarFormulaBlueprint({
  title,
  text,
}: {
  title?: string;
  text: string;
}) {
  const parsed = useMemo(() => parseGrammarFormula(text), [text]);

  return (
    <section className="rounded-xl border border-sky-500/25 bg-sky-500/[0.04] p-4 dark:border-sky-400/25 dark:bg-sky-400/[0.05]">
      <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-bold text-sky-800 dark:text-sky-300">
        <Layers size={14} className="shrink-0" aria-hidden />
        <span>{title || "ساختار و فرمول"}</span>
      </div>

      <div className="space-y-2.5">
        {parsed.clauses.map((clause, cIdx) => (
          <div
            key={cIdx}
            dir={clause.dir}
            className="flex flex-wrap items-center gap-1.5"
          >
            {clause.tokens.map((tok, tIdx) => {
              if (tok.kind === "operator") {
                return (
                  <span
                    key={tIdx}
                    aria-hidden="true"
                    className="px-1 text-sm font-bold text-muted-foreground select-none"
                  >
                    {tok.text}
                  </span>
                );
              }
              if (tok.kind === "arrow") {
                return (
                  <span
                    key={tIdx}
                    aria-hidden="true"
                    className="px-1 text-sm font-bold text-sky-600 dark:text-sky-400 select-none"
                  >
                    {tok.text}
                  </span>
                );
              }
              const role = tok.role ?? "neutral";
              return (
                <span
                  key={tIdx}
                  dir={tok.dir}
                  data-formula-role={role}
                  className={cn(
                    "inline-flex max-w-full items-center break-words rounded-lg border px-2.5 py-1 text-[13.5px] font-semibold leading-6",
                    tok.dir === "ltr" && "font-en text-left",
                    ROLE_SURFACE[role],
                  )}
                >
                  {tok.text}
                </span>
              );
            })}
          </div>
        ))}
      </div>

      {parsed.trailingNoteFa && (
        <p className="mt-3 max-w-[66ch] border-t border-sky-500/20 pt-2.5 text-[13.5px] leading-7 text-muted-foreground">
          <GrammarRichText text={parsed.trailingNoteFa} />
        </p>
      )}
    </section>
  );
}
