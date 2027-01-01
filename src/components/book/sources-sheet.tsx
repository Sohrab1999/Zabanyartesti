"use client";

import type { ReactNode } from "react";
import { BookOpen, ExternalLink, FileCheck2, Scale } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { TEXTBOOK_SOURCE_CREDITS, WORD_ATLAS_ATTRIBUTION } from "@/data/sources-attribution";

interface SourcesSheetProps {
  open: boolean;
  onClose: () => void;
}

const LATIN_RUN_RE = /(\([A-Za-z][A-Za-z0-9.,&\- ]*\)|[A-Za-z][A-Za-z0-9.,&\- ]*[A-Za-z0-9.]|[A-Za-z])/g;

/** ایزوله‌سازی نام‌های انگلیسی داخل جملات فارسی با <bdi dir="ltr"> برای جلوگیری از شکستگی BiDi */
function renderBidiText(text: string): ReactNode {
  if (!/[\u0600-\u06FF]/.test(text)) {
    return (
      <bdi dir="ltr" className="font-en inline-block">
        {text}
      </bdi>
    );
  }
  const parts = text.split(LATIN_RUN_RE);
  return parts.map((part, idx) =>
    idx % 2 === 1 ? (
      <span key={idx}>
        <bdi dir="ltr" className="font-en inline-block whitespace-nowrap">
          {part}
        </bdi>
        {"\u200F"}
      </span>
    ) : (
      <span key={idx}>{part}</span>
    ),
  );
}

/**
 * شیت/مودال رسمی «منابع» وب‌اپ (انطباق کامل با تصمیم مالک O4).
 * تنها محل مجاز برای نمایش اطلاعات منبع، مجوز CC BY 4.0 و افشای تغییرات تصاویر Word Atlas.
 */
export function SourcesSheet({ open, onClose }: SourcesSheetProps) {
  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent
        onOpenAutoFocus={(e) => e.preventDefault()}
        className="flex max-h-[85dvh] flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-lg"
        dir="rtl"
      >
        <DialogHeader className="shrink-0 border-b px-5 py-4 text-right">
          <DialogTitle className="flex items-center gap-2 text-right text-base font-bold">
            <Scale size={18} className="text-primary" aria-hidden />
            منابع علمی، آموزشی و حقوقی برنامه
          </DialogTitle>
          <DialogDescription className="text-right text-xs leading-5">
            فهرست منابع مؤلفان جزوه‌های آموزشی و منابع متن‌باز به‌کاررفته در کتابخانه ویژن.
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4">
          <section className="space-y-2.5">
            <h3 className="flex items-center gap-1.5 text-xs font-bold text-foreground">
              <BookOpen size={14} className="text-primary" aria-hidden />
              منابع جزوه‌ها و کتاب‌های آموزشی
            </h3>
            <div className="space-y-2.5">
              {TEXTBOOK_SOURCE_CREDITS.map((item) => (
                <div key={item.id} className="space-y-1.5 rounded-xl border bg-muted/30 p-3.5 text-xs">
                  <p className="font-bold leading-6 text-foreground">
                    {renderBidiText(item.gradesFa)}
                  </p>
                  <p className="inline-block rounded-md bg-background/85 px-2 py-1 text-[11px] font-semibold leading-5 text-foreground/85">
                    {renderBidiText(item.authorsFa)}
                  </p>
                  <p className="text-xs leading-6 text-muted-foreground">
                    {renderBidiText(item.descriptionFa)}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-3 rounded-xl border border-primary/25 bg-primary/5 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 text-xs font-bold text-primary">
                <FileCheck2 size={14} aria-hidden />
                {WORD_ATLAS_ATTRIBUTION.titleFa}
              </h3>
              <bdi
                dir="ltr"
                className="font-en rounded-md border border-primary/30 bg-background/80 px-2 py-0.5 text-[11px] font-bold text-foreground"
              >
                {WORD_ATLAS_ATTRIBUTION.licenseName}
              </bdi>
            </div>

            <div className="space-y-1.5 text-xs leading-6 text-foreground">
              <p>
                <span className="font-bold text-muted-foreground">پدیدآورندگان (Attribution): </span>
                <bdi dir="ltr" className="font-en font-bold text-foreground">
                  {WORD_ATLAS_ATTRIBUTION.contributors}
                </bdi>
              </p>
              <p>
                <span className="font-bold text-muted-foreground">مجوز انتشار (License): </span>
                <bdi dir="ltr" className="font-en font-semibold">
                  Creative Commons Attribution 4.0 International ({WORD_ATLAS_ATTRIBUTION.licenseName})
                </bdi>
              </p>
            </div>

            <div className="space-y-1.5 rounded-xl border bg-background/85 p-3 text-xs leading-6 text-muted-foreground">
              <p>{WORD_ATLAS_ATTRIBUTION.modificationDisclosureFa}</p>
              <p dir="ltr" className="font-en text-[11px] leading-5 text-muted-foreground">
                {WORD_ATLAS_ATTRIBUTION.modificationDisclosureEn}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <a
                href={WORD_ATLAS_ATTRIBUTION.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                dir="ltr"
                aria-label="Word Atlas Repository (در تب جدید باز می‌شود)"
                className="font-en inline-flex min-h-10 items-center gap-1.5 rounded-lg border bg-card px-3 py-2 text-xs font-bold text-primary transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span>Word Atlas Repository</span>
                <ExternalLink size={13} aria-hidden />
              </a>
              <a
                href={WORD_ATLAS_ATTRIBUTION.licenseUrl}
                target="_blank"
                rel="noopener noreferrer"
                dir="ltr"
                aria-label={`${WORD_ATLAS_ATTRIBUTION.licenseName} License Text (در تب جدید باز می‌شود)`}
                className="font-en inline-flex min-h-10 items-center gap-1.5 rounded-lg border bg-card px-3 py-2 text-xs font-bold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span>{WORD_ATLAS_ATTRIBUTION.licenseName} License Text</span>
                <ExternalLink size={13} aria-hidden />
              </a>
            </div>
          </section>
        </div>

        <div className="flex shrink-0 justify-end border-t bg-background px-5 py-3">
          <Button variant="outline" onClick={onClose} className="min-h-11 w-full rounded-xl px-6 text-xs font-bold sm:w-auto">
            بستن
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
