"use client";

import { ArrowUpLeft, Scale } from "lucide-react";
import { getConfusableGroup } from "@/lib/dictionary/confusables-lexicon";
import { cleanHeadword } from "@/lib/word-clean";
import { cn } from "@/lib/utils";

interface WordConfusablesCardProps {
  headword: string;
  onSelectWord: (word: string) => void;
}

/** کارت فشردهٔ مقایسهٔ واژگان گمراه‌کننده با مثال متضاد دوزبانه و پرش فوری به واژهٔ مقابل */
export function WordConfusablesCard({ headword, onSelectWord }: WordConfusablesCardProps) {
  const group = getConfusableGroup(headword);
  if (!group) return null;
  const activeKey = (cleanHeadword(headword) || headword).trim().toLowerCase();

  return (
    <section
      aria-label={group.titleFa}
      className="space-y-2.5 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 dark:border-amber-400/25 dark:bg-amber-400/8"
    >
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <h3 className="flex items-center gap-1.5 text-xs font-black text-amber-900 dark:text-amber-200">
          <Scale size={14} className="shrink-0 text-amber-600 dark:text-amber-400" aria-hidden />
          <span>مقایسهٔ واژگان گمراه‌کننده</span>
          <span className="font-semibold text-muted-foreground">· {group.titleFa}</span>
        </h3>
        <span className="text-[11px] text-muted-foreground">روی واژهٔ مقابل بزنید تا مدخل آن باز شود</span>
      </div>

      <div className={cn("grid gap-2", group.items.length === 2 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1 sm:grid-cols-2")}>
        {group.items.map((item) => {
          const isCurrent = item.word.toLowerCase() === activeKey;
          return (
            <div
              key={item.word}
              className={cn(
                "space-y-1.5 rounded-md border p-2.5 transition-colors",
                isCurrent
                  ? "border-primary/40 bg-card shadow-xs dark:bg-card/80"
                  : "border-border/75 bg-card/75 hover:border-primary/35 dark:bg-card/55",
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  {isCurrent ? (
                    <span dir="ltr" className="font-en text-[13px] font-black text-primary">
                      {item.word}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSelectWord(item.word)}
                      className="inline-flex min-h-7 items-center gap-1 rounded-md text-[13px] font-black text-primary hover:underline"
                    >
                      <span dir="ltr" className="font-en">{item.word}</span>
                      <ArrowUpLeft size={12} aria-hidden />
                    </button>
                  )}
                  <span className="text-[11.5px] font-bold text-foreground">— {item.glossFa}</span>
                </div>
                {isCurrent && (
                  <span className="rounded-md border border-primary/30 bg-primary/10 px-1.5 py-0.5 text-[11px] font-bold text-primary">
                    این واژه
                  </span>
                )}
              </div>

              <p className="text-[11.5px] leading-relaxed text-muted-foreground">{item.tipFa}</p>

              <div className="space-y-0.5 border-t border-border/60 pt-1.5">
                <p dir="ltr" className="font-en text-left text-[11.5px] font-medium leading-5 text-foreground/90">
                  {item.exampleEn}
                </p>
                <p className="text-[11px] leading-5 text-muted-foreground">{item.exampleFa}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
