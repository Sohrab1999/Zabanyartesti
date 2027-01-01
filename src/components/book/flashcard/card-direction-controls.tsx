"use client";

import { ArrowLeftRight, Keyboard, Volume2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { FlashcardDirection } from "./flashcard-prefs";

export interface CardDirectionControlsProps {
  cardDirection: FlashcardDirection;
  onChangeCardDirection: (dir: FlashcardDirection) => void;
  autoSpeak: boolean;
  onToggleAutoSpeak: () => void;
  typingInReverse: boolean;
  onToggleTypingInReverse: () => void;
}

/**
 * کنترل فشرده و مشترک جهت نمایش کارت، صدای خودکار و تاگل اختیاری «تست املا» (فقط در حالت fa-en)
 * برای همگام‌سازی کامل بین تنظیمات «مرور امروز» و «فلاش‌کارت SRS».
 */
export function CardDirectionControls({
  cardDirection,
  onChangeCardDirection,
  autoSpeak,
  onToggleAutoSpeak,
  typingInReverse,
  onToggleTypingInReverse,
}: CardDirectionControlsProps) {
  const chipCls = (active: boolean) =>
    cn(
      "flex min-h-9 items-center whitespace-nowrap rounded-full border px-3.5 text-[12px] font-bold transition-all active:scale-95",
      active
        ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/25"
        : "text-muted-foreground hover:bg-muted",
    );

  return (
    <div>
      <p className="mb-2 flex items-center gap-1.5 text-[12px] font-bold">
        <ArrowLeftRight size={13} className="text-primary" aria-hidden /> جهت نمایش کارت و صوت
      </p>
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => onChangeCardDirection("en-fa")}
          aria-pressed={cardDirection === "en-fa"}
          className={chipCls(cardDirection === "en-fa")}
        >
          انگلیسی ← فارسی
        </button>
        <button
          type="button"
          onClick={() => onChangeCardDirection("fa-en")}
          aria-pressed={cardDirection === "fa-en"}
          className={chipCls(cardDirection === "fa-en")}
        >
          فارسی ← انگلیسی
        </button>
        <button
          type="button"
          onClick={onToggleAutoSpeak}
          aria-pressed={autoSpeak}
          className={chipCls(autoSpeak)}
          title="پخش خودکار تلفظ"
        >
          <Volume2 size={13} className="ml-1" aria-hidden /> صدای خودکار
        </button>
        {cardDirection === "fa-en" && (
          <button
            type="button"
            onClick={onToggleTypingInReverse}
            aria-pressed={typingInReverse}
            className={chipCls(typingInReverse)}
            title="تمرین نوشتن املای انگلیسی پیش از دیدن پاسخ"
          >
            <Keyboard size={13} className="ml-1" aria-hidden /> تست املا
          </button>
        )}
      </div>
    </div>
  );
}
