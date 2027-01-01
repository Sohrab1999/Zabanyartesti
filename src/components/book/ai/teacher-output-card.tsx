"use client";

import { GraduationCap, Lightbulb, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { faNum } from "@/components/book/games/shared";
import { SpeakButton } from "../speak-button";
import { ClickableEnText } from "../word-lookup";
import { AI_FALLBACK_LABEL } from "./ai-pipeline";
import { parseTeacherReply } from "./teacher-output-parser";
import { extractEnglishForSpeech } from "./tutor-helpers";

export interface TeacherOutputCardProps {
  topic: string;
  reply: string;
  cached?: boolean;
  fallback?: boolean;
  loading?: boolean;
  onRetry: () => void;
}

export function TeacherOutputCard({
  topic,
  reply,
  cached = false,
  fallback = false,
  loading = false,
  onRetry,
}: TeacherOutputCardProps) {
  const parsed = parseTeacherReply(reply);
  const hasStructured =
    Boolean(parsed.mainPoint) || parsed.examples.length > 0 || Boolean(parsed.goldenTip);
  const speech = extractEnglishForSpeech(reply);

  return (
    <Card className="border-emerald-500/30 bg-emerald-500/5">
      <CardContent className="space-y-3.5 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-500/20 pb-2.5">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-[13px] font-black text-emerald-800 dark:text-emerald-200">
              <GraduationCap size={15} aria-hidden />
              <span>درس‌نامهٔ معلم خصوصی</span>
            </p>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {topic}
              {cached ? " · پاسخ ذخیره‌شده" : ""}
              {fallback ? ` · ${AI_FALLBACK_LABEL}` : ""}
            </p>
          </div>
          {speech && (
            <SpeakButton text={speech} size="sm" label="روخوانی همهٔ مثال‌های انگلیسی" />
          )}
        </div>

        {hasStructured ? (
          <div className="space-y-3">
            {parsed.mainPoint && (
              <div className="rounded-xl border border-emerald-500/20 bg-card/85 p-3">
                <p className="text-xs font-black text-emerald-700 dark:text-emerald-300">
                  نکتهٔ اصلی
                </p>
                <p className="mt-1 text-[13px] leading-7 text-foreground">
                  {parsed.mainPoint}
                </p>
              </div>
            )}

            {parsed.examples.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-black text-foreground">مثال‌های کاربردی</p>
                {parsed.examples.map((ex, idx) => (
                  <div
                    key={idx}
                    className="space-y-1.5 rounded-xl border border-border/80 bg-card p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 flex-1 items-start gap-2">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-primary/10 text-xs font-bold tabular-nums text-primary">
                          {faNum(idx + 1)}
                        </span>
                        <p
                          dir="ltr"
                          className="min-w-0 flex-1 text-left font-en text-[13.5px] leading-7 text-foreground"
                        >
                          <ClickableEnText text={ex.en} />
                        </p>
                      </div>
                      <SpeakButton
                        text={ex.en}
                        size="sm"
                        label={`شنیدن مثال ${faNum(idx + 1)}`}
                      />
                    </div>
                    {ex.fa && (
                      <p dir="rtl" className="pr-7 text-xs leading-6 text-muted-foreground">
                        {ex.fa}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {parsed.goldenTip && (
              <div className="flex items-start gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 p-3">
                <Lightbulb
                  size={15}
                  aria-hidden
                  className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400"
                />
                <div className="text-xs leading-6 text-foreground">
                  <span className="font-black text-amber-700 dark:text-amber-300">
                    نکتهٔ طلایی:{" "}
                  </span>
                  <span>{parsed.goldenTip}</span>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="whitespace-pre-line text-[13.5px] leading-8 text-foreground">
            {parsed.fallbackText}
          </div>
        )}

        <Button
          type="button"
          variant="secondary"
          className="min-h-11 w-full gap-2 rounded-xl bg-emerald-600/15 text-emerald-800 hover:bg-emerald-600/25 dark:text-emerald-200"
          onClick={onRetry}
          disabled={loading}
          aria-label="پرسش دوباره از معلم خصوصی"
        >
          <RefreshCw size={14} aria-hidden />
          دوباره توضیح بده
        </Button>
      </CardContent>
    </Card>
  );
}
