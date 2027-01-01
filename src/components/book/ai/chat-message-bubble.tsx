"use client";

import type { ReactNode } from "react";
import { Bot, Lightbulb, RotateCcw, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SpeakButton } from "../speak-button";
import { ClickableEnText } from "../word-lookup";
import { parseCoachMessage } from "./chat-message-parser";

export interface ChatMessageBubbleProps {
  role: "user" | "assistant";
  content: string;
  failed?: boolean;
  sending?: boolean;
  assistantLabel?: string;
  assistantAvatar?: ReactNode;
  assistantAvatarClass?: string;
  onRetry?: () => void;
}

export function ChatMessageBubble({
  role,
  content,
  failed = false,
  sending = false,
  assistantLabel = "دستیار زبان",
  assistantAvatar,
  assistantAvatarClass,
  onRetry,
}: ChatMessageBubbleProps) {
  if (role === "user") {
    return (
      <div className="flex flex-row-reverse items-start gap-2.5">
        <span
          aria-hidden
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground"
        >
          <User size={15} />
        </span>
        <div className="flex max-w-[84%] flex-col items-end gap-1.5">
          <div
            className={cn(
              "whitespace-pre-line rounded-2xl rounded-tl-sm border px-3.5 py-2.5 text-[13px] leading-7",
              failed
                ? "border-destructive/50 bg-destructive/10 text-foreground"
                : "border-primary bg-primary text-primary-foreground",
            )}
          >
            {content}
          </div>
          {failed && (
            <div className="flex items-center gap-2 text-xs text-destructive" role="alert">
              <span>ارسال ناموفق بود</span>
              {onRetry && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={sending}
                  onClick={onRetry}
                  className="h-7 gap-1 rounded-lg border-destructive/40 px-2.5 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
                >
                  <RotateCcw size={12} aria-hidden />
                  تلاش دوباره
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  const parsed = parseCoachMessage(content);

  return (
    <div className="flex items-start gap-2.5">
      <span
        aria-hidden
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl",
          assistantAvatarClass ?? "bg-primary text-primary-foreground",
        )}
      >
        {assistantAvatar ?? <Bot size={15} />}
      </span>

      <div className="flex max-w-[86%] flex-col gap-2">
        <div className="rounded-2xl rounded-tr-sm border bg-card px-3.5 py-2.5 text-[13px] leading-7">
          <div className="mb-1.5 flex items-center justify-between gap-2 border-b border-border/60 pb-1.5">
            <span className="text-xs font-semibold text-muted-foreground">
              {assistantLabel}
            </span>
            {parsed.speechText && (
              <SpeakButton
                text={parsed.speechText}
                size="sm"
                label="شنیدن تلفظ انگلیسی پاسخ"
              />
            )}
          </div>

          <div className="space-y-1.5">
            {parsed.lines.length > 0 ? (
              parsed.lines.map((line, idx) =>
                line.kind === "en" ? (
                  <p
                    key={idx}
                    dir="ltr"
                    className="text-left font-en text-[13.5px] leading-7 text-foreground"
                  >
                    <ClickableEnText text={line.text} />
                  </p>
                ) : (
                  <p
                    key={idx}
                    dir="rtl"
                    className="text-right text-[12.5px] leading-6 text-muted-foreground"
                  >
                    {line.text}
                  </p>
                ),
              )
            ) : (
              <p className="whitespace-pre-line text-[13px] leading-7">{content}</p>
            )}
          </div>
        </div>

        {parsed.coachTip && (
          <div
            dir="rtl"
            className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs leading-6 text-foreground"
          >
            <Lightbulb
              size={15}
              aria-hidden
              className="mt-1 shrink-0 text-amber-600 dark:text-amber-400"
            />
            <div>
              <span className="font-bold text-amber-700 dark:text-amber-300">
                نکتهٔ اصلاح مربی:{" "}
              </span>
              <span>{parsed.coachTip}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
