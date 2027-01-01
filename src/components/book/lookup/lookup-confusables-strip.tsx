"use client";

import { ArrowUpLeft, Scale } from "lucide-react";
import { getConfusableGroup } from "@/lib/dictionary/confusables-lexicon";
import { cleanHeadword } from "@/lib/word-clean";

interface LookupConfusablesStripProps {
  word: string;
  onSelectWord?: (word: string) => void;
}

/** نسخهٔ فشرده و غیرمزاحم مقایسهٔ واژگان گمراه‌کننده برای پاپ‌آپ ریدینگ با پرش و پشتیبانی backStack */
export function LookupConfusablesStrip({ word, onSelectWord }: LookupConfusablesStripProps) {
  const group = getConfusableGroup(word);
  if (!group) return null;

  const activeKey = (cleanHeadword(word) || word).trim().toLowerCase();
  const current = group.items.find((item) => item.word.toLowerCase() === activeKey);
  const peers = group.items.filter((item) => item.word.toLowerCase() !== activeKey);
  if (peers.length === 0) return null;

  return (
    <section
      aria-label={`واژگان گمراه‌کننده: ${group.titleFa}`}
      className="space-y-1.5 rounded-xl border border-amber-500/30 bg-amber-500/6 p-2.5 dark:border-amber-400/25 dark:bg-amber-400/10"
    >
      <div className="flex flex-wrap items-center justify-between gap-1">
        <p className="flex items-center gap-1 text-[11px] font-black text-amber-900 dark:text-amber-200">
          <Scale size={12} className="shrink-0 text-amber-600 dark:text-amber-400" aria-hidden />
          <span>با این واژه اشتباه نگیرید</span>
        </p>
        <span className="text-[11px] font-semibold text-muted-foreground">{group.titleFa}</span>
      </div>

      {current && (
        <p className="rounded-md border border-primary/25 bg-card/85 px-2 py-1 text-[11.5px] leading-5 text-foreground/90">
          <span dir="ltr" className="font-en font-black text-primary">{current.word}</span>
          <span className="mx-1 font-bold text-foreground">— {current.glossFa}:</span>
          <span className="text-muted-foreground">{current.tipFa}</span>
        </p>
      )}

      <div className="space-y-1">
        {peers.map((peer) => (
          <div
            key={peer.word}
            className="flex items-start justify-between gap-2 rounded-md border border-border/70 bg-card/75 px-2 py-1.5"
          >
            <div className="min-w-0 flex-1 text-[11.5px] leading-5">
              <p className="font-bold text-foreground">
                <span dir="ltr" className="font-en font-black text-primary">{peer.word}</span>
                <span className="mx-1 text-muted-foreground">—</span>
                <span>{peer.glossFa}</span>
              </p>
              <p className="text-[11px] leading-4 text-muted-foreground">{peer.tipFa}</p>
            </div>
            {onSelectWord && (
              <button
                type="button"
                onClick={() => onSelectWord(peer.word)}
                aria-label={`باز کردن مدخل ${peer.word}`}
                className="inline-flex min-h-8 shrink-0 items-center gap-1 rounded-md border border-primary/35 bg-primary/10 px-2 text-[11px] font-black text-primary transition-colors hover:bg-primary/18 active:scale-95"
              >
                <span dir="ltr" className="font-en">{peer.word}</span>
                <ArrowUpLeft size={12} aria-hidden />
              </button>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
