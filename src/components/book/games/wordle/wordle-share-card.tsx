"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn, faNum } from "@/lib/utils";
import { MAX_ROWS } from "./constants";
import { VERDICT_FACE } from "./helpers";
import { buildSpoilerFreeShareText, buildWordleVerdictMatrix } from "./wordle-share";
import type { WordLevel } from "./types";

interface WordleShareCardProps {
  guesses: string[];
  answer: string;
  wordLen: WordLevel;
  won: boolean;
  isDaily: boolean;
  dateKey: string;
  activeStreak: number;
}

async function copyTextSafe(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      /* fallback below */
    }
  }
  if (typeof document === "undefined") return false;
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    document.body.removeChild(ta);
  }
}

export function WordleShareCard({
  guesses,
  answer,
  wordLen,
  won,
  isDaily,
  dateKey,
  activeStreak,
}: WordleShareCardProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
  }, []);

  const matrix = useMemo(
    () => buildWordleVerdictMatrix(guesses, answer, wordLen),
    [guesses, answer, wordLen],
  );
  const shareText = useMemo(
    () => buildSpoilerFreeShareText({ guesses, answer, wordLen, won, isDaily, dateKey, activeStreak }),
    [guesses, answer, wordLen, won, isDaily, dateKey, activeStreak],
  );

  if (matrix.length === 0) return null;

  async function handleCopy() {
    const ok = await copyTextSafe(shareText);
    if (ok) {
      setCopied(true);
      toast.success("نتیجهٔ بدون اسپویل کپی شد");
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 2000);
    } else {
      toast.error("کپی خودکار ممکن نشد");
    }
  }

  return (
    <section
      aria-label="کارت اشتراک‌گذاری بدون اسپویل"
      className="mx-auto mt-3 max-w-xl rounded-2xl border bg-card p-4 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-right">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Share2 size={15} aria-hidden />
          </span>
          <div>
            <p className="text-xs font-black text-foreground">الگوی بدون اسپویل حدس‌ها</p>
            <p className="text-xs text-muted-foreground">
              {isDaily ? (
                <>
                  چالش روزانه <bdi dir="ltr" className="font-en font-bold tabular-nums">{dateKey}</bdi>
                </>
              ) : (
                <>حالت بی‌نهایت · {faNum(wordLen)} حرفی</>
              )}
              {" · "}
              {won ? `${faNum(guesses.length)} از ${faNum(MAX_ROWS)}` : `پایان در ${faNum(MAX_ROWS)} حدس`}
            </p>
          </div>
        </div>

        <Button type="button" variant="outline" onClick={() => void handleCopy()} className="min-h-11 gap-1.5 text-xs font-bold">
          {copied ? <Check size={15} aria-hidden className="text-emerald-600" /> : <Copy size={15} aria-hidden />}
          {copied ? "کپی شد" : "کپی نتیجهٔ بدون اسپویل"}
        </Button>
      </div>

      <div
        dir="ltr"
        role="img"
        aria-label={`ماتریس رنگی ${faNum(matrix.length)} حدس بدون افشای واژه`}
        className="mt-3 flex flex-col items-center gap-1 rounded-xl bg-muted/40 py-3"
      >
        {matrix.map((row, ri) => (
          <div key={ri} className="flex gap-1">
            {row.map((v, ci) => (
              <span
                key={ci}
                className={cn(
                  "relative flex h-6 w-6 items-center justify-center rounded border",
                  VERDICT_FACE[v],
                )}
              >
                {v === "correct" && <Check size={11} strokeWidth={3} aria-hidden />}
                {v === "present" && <span aria-hidden className="h-2 w-2 rounded-full border-[1.75px] border-amber-950/80" />}
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
