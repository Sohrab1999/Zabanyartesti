"use client";

import { useState } from "react";
import { Image as ImageIcon, Languages } from "lucide-react";
import { cn, faNum } from "@/lib/utils";
import type { CardItem, MatchMode } from "./engine";

interface VisualCardFaceProps {
  card: CardItem;
}

/**
 * رندر رویِ بازِ کارت در بازی «تطبیق حافظه» (`en` | `fa` | `img`).
 * با رعایت کامل تصمیم مالک O4 (صفر برچسب منبع روی کارت) و Fallback خودکار به معنی فارسی در صورت خطای شبکه.
 */
export function VisualCardFace({ card }: VisualCardFaceProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  if (card.side === "en") {
    return (
      <span dir="ltr" className="font-en text-center text-[13px] font-black sm:text-[15px]">
        {card.word}
      </span>
    );
  }

  if (card.side === "img" && card.imageUrl && !imgFailed) {
    return (
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-lg">
        {!imgLoaded && <span aria-hidden className="absolute inset-0 animate-pulse rounded-lg bg-muted/65" />}
        <img
          src={card.imageUrl}
          alt={card.meaning}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgFailed(true)}
          className={cn(
            "h-full w-full rounded-lg object-cover transition-opacity duration-200",
            imgLoaded ? "opacity-100" : "opacity-0",
          )}
        />
      </div>
    );
  }

  return (
    <span className="text-center text-[12px] font-bold leading-6 sm:text-[13px]">
      {card.meaning}
    </span>
  );
}

interface MemoryModePickerProps {
  value: MatchMode;
  onChange: (mode: MatchMode) => void;
  visualCount: number;
}

/** انتخابگر حالت بازی در صفحهٔ تنظیمات («واژه ↔ معنی فارسی» یا «واژه ↔ تصویر») */
export function MemoryModePicker({ value, onChange, visualCount }: MemoryModePickerProps) {
  return (
    <div>
      <p className="mb-2 text-[13px] font-bold">حالت تطبیق کارت‌ها</p>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" role="group" aria-label="حالت تطبیق کارت‌ها">
        <button
          type="button"
          onClick={() => onChange("en-fa")}
          aria-pressed={value === "en-fa"}
          className={cn(
            "flex min-h-11 items-center gap-2.5 rounded-xl border px-3.5 py-2 text-right text-[12px] font-bold transition-all",
            value === "en-fa"
              ? "border-primary bg-primary/10 text-primary shadow-sm ring-1 ring-primary/30"
              : "text-muted-foreground hover:bg-muted",
          )}
        >
          <Languages size={16} className="shrink-0" />
          <div>
            <div>واژه ↔ معنی فارسی</div>
            <div className="text-[10px] font-normal opacity-80">تطبیق کلاسیک سرواژه و ترجمه</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onChange("en-img")}
          aria-pressed={value === "en-img"}
          className={cn(
            "flex min-h-11 items-center gap-2.5 rounded-xl border px-3.5 py-2 text-right text-[12px] font-bold transition-all",
            value === "en-img"
              ? "border-emerald-500 bg-emerald-500/10 text-emerald-700 shadow-sm ring-1 ring-emerald-500/30 dark:text-emerald-300"
              : "text-muted-foreground hover:bg-muted",
          )}
        >
          <ImageIcon size={16} className="shrink-0" />
          <div>
            <div>واژه ↔ تصویر ({faNum(visualCount)} واژه)</div>
            <div className="text-[10px] font-normal opacity-80">یادگیری بصری مستقیم با کارت‌های تصویری</div>
          </div>
        </button>
      </div>
    </div>
  );
}
