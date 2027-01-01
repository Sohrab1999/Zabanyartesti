"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { ReasoningLogEntry } from "@/lib/grammar-practice/session-types";
import type { ConfidenceLevel } from "@/lib/grammar-practice/types";

interface ReasoningCheckBoxProps {
  itemId: string;
  questionFa: string;
  choicesFa: readonly string[];
  existingLog?: ReasoningLogEntry;
  onSaveReasoning: (entry: ReasoningLogEntry) => void;
}

const CONFIDENCE_OPTIONS: readonly { value: ConfidenceLevel; labelFa: string }[] = [
  { value: "high", labelFa: "مطمئن" },
  { value: "medium", labelFa: "تا حدی" },
  { value: "low", labelFa: "حدس زدم" },
];

export function ReasoningCheckBox({
  itemId,
  questionFa,
  choicesFa,
  existingLog,
  onSaveReasoning,
}: ReasoningCheckBoxProps) {
  const [selectedCue, setSelectedCue] = useState(existingLog?.selectedCueFa ?? "");
  const [confidence, setConfidence] = useState<ConfidenceLevel | null>(
    existingLog?.confidence ?? null,
  );

  function handlePickCue(cue: string) {
    setSelectedCue(cue);
    if (confidence) onSaveReasoning({ itemId, selectedCueFa: cue, confidence });
  }

  function handlePickConfidence(conf: ConfidenceLevel) {
    setConfidence(conf);
    const cue = selectedCue || choicesFa[0] || "تشخیص شخصی";
    setSelectedCue(cue);
    onSaveReasoning({ itemId, selectedCueFa: cue, confidence: conf });
  }

  return (
    <div className="space-y-2.5 rounded-xl border border-border/80 bg-muted/20 p-3.5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-bold text-foreground">بررسی اختیاری استدلال و اطمینان</span>
        <span className="text-[11px] text-muted-foreground">
          ثبت برای خودارزیابی؛ تأثیری روی نمره ندارد
        </span>
      </div>

      <p className="text-muted-foreground">{questionFa}</p>

      <div className="flex flex-wrap gap-1.5">
        {choicesFa.map((choice) => (
          <button
            key={choice}
            type="button"
            onClick={() => handlePickCue(choice)}
            className={cn(
              "min-h-9 rounded-lg border px-2.5 py-1.5 text-right text-[11.5px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
              selectedCue === choice
                ? "border-primary bg-primary/10 text-primary"
                : "border-border/80 bg-card text-foreground hover:border-primary/40",
            )}
          >
            {choice}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-0.5">
        <span className="text-[11.5px] font-semibold text-muted-foreground">میزان اطمینان:</span>
        {CONFIDENCE_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => handlePickConfidence(opt.value)}
            className={cn(
              "min-h-9 whitespace-nowrap rounded-lg border px-3 py-1 text-[11.5px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
              confidence === opt.value
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border/80 bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            {opt.labelFa}
          </button>
        ))}
      </div>
    </div>
  );
}
