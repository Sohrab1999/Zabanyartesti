"use client";

import { useMemo } from "react";
import { parseBilingualRichText } from "@/lib/grammar-presentation/rich-text-parser";
import { cn } from "@/lib/utils";

/**
 * رندر متن دوزبانهٔ فارسی/انگلیسی با ایزوله‌سازی خودکار `<bdi dir="ltr">`
 * و نشانه‌گذاری آرام اصطلاحات داخل گیومه بدون کادرهای تودرتو.
 */
export function GrammarRichText({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const segments = useMemo(() => parseBilingualRichText(text), [text]);

  return (
    <span className={className}>
      {segments.map((seg, idx) => {
        if (seg.kind === "en") {
          return (
            <bdi
              key={idx}
              dir="ltr"
              className="font-en mx-0.5 inline-block text-[14.5px] font-medium text-foreground"
            >
              {seg.text}
            </bdi>
          );
        }
        if (seg.kind === "quote") {
          return (
            <span key={idx} className="font-semibold text-foreground">
              {seg.text}
            </span>
          );
        }
        return <span key={idx}>{seg.text}</span>;
      })}
    </span>
  );
}

/**
 * بلوک متن ویرایشی درسنامه (بدون جعبهٔ خاکستری خفه، عرض سطر استاندارد `68ch` و اندازهٔ خوانای `15px`).
 */
export function GrammarTextBlock({
  title,
  text,
}: {
  title?: string;
  text: string;
}) {
  return (
    <section className="space-y-2">
      {title && (
        <h4 className="text-[15px] font-bold tracking-normal text-foreground">
          {title}
        </h4>
      )}
      <p className={cn("max-w-[68ch] text-[15px] leading-[1.95] text-foreground/85")}>
        <GrammarRichText text={text} />
      </p>
    </section>
  );
}
