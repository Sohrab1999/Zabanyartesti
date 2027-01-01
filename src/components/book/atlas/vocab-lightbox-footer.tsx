"use client";

import { useState } from "react";
import { Check, Copy, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { useStarredWords, toggleStar } from "@/lib/star-store";
import { DialectPhoneticButtons } from "../audio/dialect-phonetic-buttons";
import { SpeakButton } from "../speak-button";

/** فوتر ۲ردیفه ایمن لایت‌باکس با تلفظ واقعی UK/US، برچسب کلیدواژهٔ مرتبط و اهداف لمسی ۴۴px */
export function VocabLightboxFooter({
  word,
  displayWord,
  phoneticUk,
  phoneticUs,
  meaningFa,
  matchedToken,
}: {
  word: string;
  displayWord: string;
  phoneticUk?: string;
  phoneticUs?: string;
  meaningFa?: string;
  matchedToken?: string;
}) {
  const [copied, setCopied] = useState(false);
  const starred = useStarredWords();
  const isStarred = starred.has(word) || starred.has(displayWord);

  async function handleCopyWord(e: React.MouseEvent) {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(displayWord);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* noop */
    }
  }

  return (
    <div className="mt-3 space-y-2.5 px-0.5">
      <div className="space-y-1">
        <div className="flex flex-wrap items-baseline justify-between gap-2" dir="ltr">
          <p className="font-en break-words text-left text-[18px] font-black leading-6 text-primary">{displayWord}</p>
        </div>
        {(phoneticUk || phoneticUs) && (
          <div onClick={(e) => e.stopPropagation()}>
            <DialectPhoneticButtons word={displayWord} phoneticUk={phoneticUk} phoneticUs={phoneticUs} compact />
          </div>
        )}
        {meaningFa && <p className="text-right text-[13.5px] font-bold leading-5 text-foreground/90">{meaningFa}</p>}
        {matchedToken && (
          <p data-lightbox-matched-token={matchedToken} className="text-right text-xs font-medium text-muted-foreground">
            تصویر مرتبط:{" "}
            <span dir="ltr" className="font-en font-bold text-foreground/85">{matchedToken}</span>
          </p>
        )}
      </div>
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-t border-border/50 pt-2.5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-1.5">
          <SpeakButton text={displayWord} size="md" showSlow />
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => toggleStar(word)}
            aria-label={isStarred ? "حذف ستاره" : "نشان‌گذاری واژه"}
            aria-pressed={isStarred}
            className={cn(
              "flex h-11 w-11 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-border/60 bg-muted/40 transition-all hover:bg-muted active:scale-95",
              isStarred ? "border-amber-500/40 bg-amber-500/10 text-amber-500" : "text-muted-foreground hover:text-amber-500",
            )}
          >
            <Star size={17} className={cn(isStarred && "fill-current")} />
          </button>
          <button
            type="button"
            onClick={(e) => void handleCopyWord(e)}
            aria-label="کپی واژه"
            title={copied ? "کپی شد" : "کپی واژه انگلیسی"}
            className="flex h-11 w-11 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-border/60 bg-muted/40 text-muted-foreground transition-all hover:bg-muted hover:text-primary active:scale-95"
          >
            {copied ? <Check size={16} className="text-emerald-600" /> : <Copy size={16} />}
          </button>
        </div>
      </div>
    </div>
  );
}
