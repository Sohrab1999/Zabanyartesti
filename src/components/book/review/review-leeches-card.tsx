"use client";

import { useState } from "react";
import { AlertTriangle, ChevronDown, ChevronUp, Volume2, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { speak } from "@/lib/speak";
import { cleanSpeechText } from "@/lib/word-clean";
import { fa, QUEUE_CAP, type QueueCard } from "./review-engine";

const INITIAL_VISIBLE = 8;

export interface ReviewLeechesCardProps {
  leeches: readonly QueueCard[];
  onStartLeechSession: () => void;
}

/**
 * کارت مدیریت کلمات دردسرساز (Leeches):
 * امکان باز/بسته کردن کل فهرست (فراتر از ۸ مورد)، تلفظ فوری روی هر ردیف و شروع تمرین ویژه.
 */
export function ReviewLeechesCard({ leeches, onStartLeechSession }: ReviewLeechesCardProps) {
  const [expanded, setExpanded] = useState(false);

  if (leeches.length === 0) return null;

  const hasOverflow = leeches.length > INITIAL_VISIBLE;
  const visible = expanded ? leeches : leeches.slice(0, INITIAL_VISIBLE);

  function speakLeech(item: QueueCard) {
    const speech =
      item.kind === "verb"
        ? `${item.front}, ${item.past ?? ""}, ${item.participle ?? ""}`
        : cleanSpeechText(item.front);
    void speak(speech);
  }

  return (
    <Card className="border-amber-500/40 bg-amber-500/5 rise-in-1">
      <CardContent className="space-y-3 p-5">
        <div className="flex items-center gap-2">
          <AlertTriangle size={17} className="shrink-0 text-amber-500" aria-hidden />
          <h2 className="flex-1 text-[14px] font-black">کلمات دردسرساز</h2>
          <span className="shrink-0 text-[11px] font-bold tabular-nums text-amber-700 dark:text-amber-300">
            {fa(leeches.length)} کارت
          </span>
        </div>

        <div
          className={expanded ? "max-h-72 space-y-1.5 overflow-y-auto pl-1" : "max-h-48 space-y-1.5 overflow-y-auto pl-1"}
          role="list"
          aria-label="فهرست کلمات دردسرساز"
        >
          {visible.map((l) => (
            <div
              key={l.key}
              role="listitem"
              className="flex items-center gap-2 rounded-xl border border-amber-500/20 bg-card px-2.5 py-2"
            >
              <button
                type="button"
                onClick={() => speakLeech(l)}
                title={`تلفظ ${l.front}`}
                aria-label={`پخش تلفظ ${l.front}`}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-amber-500/15 hover:text-amber-700 dark:hover:text-amber-300"
              >
                <Volume2 size={14} aria-hidden />
              </button>
              <span dir="ltr" className="shrink-0 font-en text-[13px] font-bold">
                {l.front}
              </span>
              <span className="min-w-0 flex-1 truncate text-[11px] text-muted-foreground">{l.meaning}</span>
              <span className="shrink-0 text-[11px] font-bold tabular-nums text-amber-700 dark:text-amber-300">
                ×{fa(l.lapses)}
              </span>
            </div>
          ))}
        </div>

        {hasOverflow && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="flex w-full items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-bold text-amber-700 transition-colors hover:bg-amber-500/10 dark:text-amber-300"
          >
            {expanded ? (
              <>
                <ChevronUp size={14} aria-hidden />
                بستن فهرست (نمایش {fa(INITIAL_VISIBLE)} مورد اول)
              </>
            ) : (
              <>
                <ChevronDown size={14} aria-hidden />
                مشاهدهٔ همهٔ {fa(leeches.length)} کلمهٔ دردسرساز
              </>
            )}
          </button>
        )}

        <Button
          variant="outline"
          onClick={onStartLeechSession}
          className="h-11 w-full gap-2 border-amber-500/50 text-amber-700 hover:bg-amber-500/10 dark:text-amber-300"
        >
          <Zap size={16} aria-hidden />
          تمرین ویژه این‌ها ({fa(Math.min(leeches.length, QUEUE_CAP))} کارت)
        </Button>
      </CardContent>
    </Card>
  );
}
