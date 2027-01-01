"use client";

import { useMemo } from "react";
import { AlertTriangle, CheckCircle2, Lightbulb, XCircle } from "lucide-react";
import { parseNoteCallout } from "@/lib/grammar-presentation/rich-text-parser";
import { cn } from "@/lib/utils";
import { GrammarRichText } from "./grammar-rich-text";

/**
 * کارت نکتهٔ تفکیک‌شده (بدون حاشیهٔ کلفت چپ/راست `border-l-4`):
 * به‌طور خودکار «تلهٔ امتحانی / ممنوعیت» را از «نکتهٔ کلیدی» با آیکون + برچسب متنی + رنگ آرام جدا می‌کند.
 */
export function GrammarNoteCallout({
  title,
  text,
}: {
  title?: string;
  text: string;
}) {
  const parsed = useMemo(() => parseNoteCallout(title, text), [title, text]);
  const isTrap = parsed.severity === "trap";

  return (
    <aside
      data-note-severity={parsed.severity}
      className={cn(
        "rounded-xl border p-4",
        isTrap
          ? "border-rose-500/30 bg-rose-500/[0.045] dark:border-rose-400/30 dark:bg-rose-400/[0.06]"
          : "border-amber-500/30 bg-amber-500/[0.045] dark:border-amber-400/30 dark:bg-amber-400/[0.06]",
      )}
    >
      <div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 text-xs font-bold",
            isTrap
              ? "text-rose-700 dark:text-rose-300"
              : "text-amber-800 dark:text-amber-300",
          )}
        >
          {isTrap ? (
            <AlertTriangle size={14} className="shrink-0" aria-hidden />
          ) : (
            <Lightbulb size={14} className="shrink-0" aria-hidden />
          )}
          <span>{isTrap ? "تلهٔ امتحانی" : "نکتهٔ کلیدی"}</span>
        </span>

        {title && (
          <>
            <span className="text-muted-foreground/60" aria-hidden="true">
              ·
            </span>
            <h4 className="text-[14px] font-bold text-foreground">{title}</h4>
          </>
        )}
      </div>

      <p className="max-w-[68ch] text-[14.5px] leading-[1.9] text-foreground/90">
        <GrammarRichText text={parsed.bodyFa} />
      </p>

      {parsed.contrast && (
        <div
          className={cn(
            "mt-3 space-y-1.5 border-t pt-3 text-[13.5px]",
            isTrap ? "border-rose-500/20" : "border-amber-500/20",
          )}
        >
          {parsed.contrast.rightEn && (
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 size={13} aria-hidden />
                <span>درست:</span>
              </span>
              <bdi dir="ltr" className="font-en text-[14px] font-semibold text-foreground">
                {parsed.contrast.rightEn}
              </bdi>
            </div>
          )}

          <div className="flex flex-wrap items-baseline gap-2">
            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-rose-700 dark:text-rose-300">
              <XCircle size={13} aria-hidden />
              <span>نادرست:</span>
            </span>
            <bdi
              dir="ltr"
              className="font-en text-[14px] font-medium text-muted-foreground line-through decoration-rose-500/60"
            >
              {parsed.contrast.wrongEn}
            </bdi>
          </div>
        </div>
      )}
    </aside>
  );
}
