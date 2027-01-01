"use client";

import { useState } from "react";
import { Eraser, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface WordOrderBuilderProps {
  wordBank: readonly string[];
  disabled: boolean;
  onSubmit: (assembledSentence: string) => void;
}

export function WordOrderBuilder({ wordBank, disabled, onSubmit }: WordOrderBuilderProps) {
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);

  function toggleWord(idx: number) {
    if (disabled) return;
    setSelectedIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx],
    );
  }

  function handleSubmit() {
    if (disabled || selectedIndices.length === 0) return;
    onSubmit(selectedIndices.map((i) => wordBank[i]!).join(" "));
  }

  return (
    <div className="space-y-2.5">
      <div
        dir="ltr"
        aria-label="جملهٔ ساخته‌شده"
        className="flex min-h-12 flex-wrap items-center gap-1.5 rounded-lg border border-dashed border-border bg-muted/20 p-2.5"
      >
        {selectedIndices.length === 0 ? (
          <span dir="rtl" className="w-full text-right text-xs text-muted-foreground">
            روی واژه‌های زیر به ترتیب کلیک کنید تا جمله ساخته شود...
          </span>
        ) : (
          selectedIndices.map((wordIdx) => (
            <button
              key={`sel-${wordIdx}`}
              type="button"
              disabled={disabled}
              onClick={() => toggleWord(wordIdx)}
              className="font-en min-h-9 rounded-md border border-primary/50 bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary transition-colors hover:bg-primary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              {wordBank[wordIdx]}
            </button>
          ))
        )}
      </div>

      <div dir="ltr" className="flex flex-wrap gap-1.5">
        {wordBank.map((word, idx) => {
          const used = selectedIndices.includes(idx);
          return (
            <button
              key={`bank-${idx}-${word}`}
              type="button"
              disabled={disabled || used}
              onClick={() => toggleWord(idx)}
              className={cn(
                "font-en min-h-10 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
                used
                  ? "border-border/50 bg-muted/30 text-muted-foreground opacity-45"
                  : "border-border bg-card text-foreground hover:border-primary/50 hover:bg-primary/5",
              )}
            >
              {word}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <Button
          type="button"
          size="sm"
          variant="ghost"
          disabled={disabled || selectedIndices.length === 0}
          onClick={() => setSelectedIndices([])}
          className="min-h-10 gap-1.5 whitespace-nowrap rounded-lg text-xs font-bold text-muted-foreground"
        >
          <Eraser size={13} aria-hidden />
          <span>پاک کردن</span>
        </Button>
        <Button
          type="button"
          size="sm"
          disabled={disabled || selectedIndices.length === 0}
          onClick={handleSubmit}
          className="min-h-10 shrink-0 gap-1.5 whitespace-nowrap rounded-lg px-4 text-xs font-black"
        >
          <Send size={13} aria-hidden />
          <span>بررسی ترتیب</span>
        </Button>
      </div>
    </div>
  );
}
