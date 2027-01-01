"use client";

import { memo } from "react";
import { Delete } from "lucide-react";
import { cn, faNum } from "@/lib/utils";
import { KEY_ROWS, VERDICT_FA, VERDICT_FACE } from "./helpers";
import type { Verdict, WordLevel } from "./types";

interface WordleKeyboardProps {
  activeLen: WordLevel;
  keyStatus: Map<string, Verdict>;
  submitGuess: () => void;
  eraseLetter: () => void;
  typeLetter: (letter: string) => void;
}

/**
 * کیبورد QWERTY روی صفحه برای بازی «وردل ویژن» با برچسب گویای حکم، نشانگر غیررنگی و حداقل ارتفاع ۴۴px
 */
export const WordleKeyboard = memo(function WordleKeyboard({
  activeLen,
  keyStatus,
  submitGuess,
  eraseLetter,
  typeLetter,
}: WordleKeyboardProps) {
  return (
    <div className="space-y-1.5">
      <div dir="ltr" role="group" aria-label="کیبورد حدس" className="space-y-1 sm:space-y-1.5">
        {KEY_ROWS.map((row, ri) => (
          <div key={ri} className="flex justify-center gap-1 sm:gap-1.5">
            {row.map((k) => {
              if (k === "enter" || k === "back") {
                const isEnter = k === "enter";
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={isEnter ? submitGuess : eraseLetter}
                    aria-label={isEnter ? "ارسال حدس" : "حذف حرف آخر"}
                    className="flex min-h-11 min-w-0 flex-[1.45] items-center justify-center rounded-lg border border-border bg-muted/60 px-1 font-en text-xs font-black text-foreground transition-colors hover:bg-muted motion-safe:active:scale-95"
                  >
                    {isEnter ? "ENTER" : <Delete size={17} aria-hidden />}
                  </button>
                );
              }
              const st = keyStatus.get(k) ?? null;
              const ariaLabel = st
                ? `حرف ${k.toUpperCase()} — ${VERDICT_FA[st]}`
                : `حرف ${k.toUpperCase()}`;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => typeLetter(k)}
                  aria-label={ariaLabel}
                  className={cn(
                    "relative flex min-h-11 min-w-0 flex-1 items-center justify-center rounded-lg border px-0.5 font-en text-[13px] font-black uppercase transition-colors motion-safe:active:scale-95",
                    !st && "border-border bg-muted/50 text-foreground hover:bg-muted",
                    st === "correct" && VERDICT_FACE.correct,
                    st === "present" && VERDICT_FACE.present,
                    st === "absent" && VERDICT_FACE.absent,
                  )}
                >
                  {k.toUpperCase()}
                  {st === "correct" && (
                    <span aria-hidden className="pointer-events-none absolute bottom-1 h-1 w-3 rounded-full bg-white/80" />
                  )}
                  {st === "present" && (
                    <span aria-hidden className="pointer-events-none absolute bottom-1 h-1.5 w-1.5 rounded-full border border-amber-950/80" />
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <p className="hidden text-center text-xs leading-5 text-muted-foreground sm:block">
        کیبورد فیزیکی هم کار می‌کند — تایپ کن، <bdi dir="ltr" className="font-en font-bold">Enter</bdi> بفرست،{" "}
        <bdi dir="ltr" className="font-en font-bold">Backspace</bdi> پاک کن. حدس باید واژه‌ای از واژگان{" "}
        {faNum(activeLen)}حرفی کتاب باشد.
      </p>
    </div>
  );
});
