"use client";

import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Copy, Printer, QrCode, School } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useBook } from "@/lib/book-context";
import { buildDeepLinkUrl } from "@/lib/deep-link";
import { buildQrSvg } from "@/lib/qr-svg";
import { faNum } from "@/lib/utils";
import { readUserName } from "@/lib/name-store";
import {
  formatTeacherBrochureBadge,
  sanitizeClassCodeInput,
  type BrochureOpenDetail,
} from "./flashcard/print-brochure-helpers";
import { triggerBrochurePrint } from "./brochure/brochure-data";
import { BrochurePrintSheet } from "./brochure/brochure-sections";

export function BrochureSheet({
  open,
  onClose,
  initialPrefill,
}: {
  open: boolean;
  onClose: () => void;
  initialPrefill?: BrochureOpenDetail;
}) {
  const { bookId, meta } = useBook();
  const [teacherName, setTeacherName] = useState(() => initialPrefill?.teacherName ?? readUserName());
  const [schoolOrClass, setSchoolOrClass] = useState(() => initialPrefill?.schoolOrClass ?? "");
  const [classCode, setClassCode] = useState(() => sanitizeClassCodeInput(initialPrefill?.classCode));
  const [copied, setCopied] = useState(false);

  const badge = useMemo(
    () => formatTeacherBrochureBadge({ teacherName, schoolOrClass, classCode }),
    [teacherName, schoolOrClass, classCode],
  );

  const origin = typeof window !== "undefined" ? window.location.origin : "https://visionone.app";
  const displayHost = typeof window !== "undefined" ? window.location.host : "visionone.app";

  const inviteUrl = useMemo(
    () =>
      buildDeepLinkUrl(origin, {
        book: bookId ?? undefined,
        view: badge.isValidClassCode ? "class" : bookId ? "home" : undefined,
        classCode: badge.isValidClassCode ? badge.classCodeFormatted : undefined,
      }),
    [origin, bookId, badge.isValidClassCode, badge.classCodeFormatted],
  );

  const miniQr = useMemo(() => buildQrSvg(inviteUrl, 2), [inviteUrl]);
  if (!open) return null;

  const copyLabel = badge.isValidClassCode
    ? `کپی لینک عضویت کلاس ${faNum(badge.classCodeFormatted)}`
    : meta ? `کپی لینک دعوت به ${meta.title}` : "کپی لینک کتابخانه ویژن";

  async function handleCopyInviteLink() {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      toast.success(
        badge.isValidClassCode
          ? `لینک عضویت مستقیم کلاس ${faNum(badge.classCodeFormatted)} کپی شد`
          : meta ? `لینک دعوت به ${meta.title} کپی شد` : "لینک دعوت به کتابخانه ویژن کپی شد",
      );
      setTimeout(() => setCopied(false), 2400);
    } catch {
      toast.error("کپی لینک انجام نشد");
    }
  }

  return (
    <>
      <Dialog open onOpenChange={(o) => { if (!o) onClose(); }}>
        <DialogContent className="max-h-[90dvh] overflow-x-hidden overflow-y-auto sm:max-w-lg" dir="rtl">
          <DialogHeader className="min-w-0">
            <DialogTitle className="flex items-center gap-2 text-right">
              <School size={18} className="text-primary" aria-hidden />
              پوستر کلاس و بروشور معلم
            </DialogTitle>
            <DialogDescription className="text-right text-xs leading-6">
              پوستر یک‌صفحه‌ای A4 با QR قابل‌اسکن آفلاین، راهنمای کلاس مجازی و نصب روی گوشی.
              مشخصات زیر اختیاری است و مستقیم روی خروجی چاپی و QR اعمال می‌شود.
            </DialogDescription>
          </DialogHeader>

          <div className="min-w-0 space-y-3 rounded-2xl border bg-muted/30 p-3.5">
            <p className="text-xs font-bold text-foreground">شخصی‌سازی پوستر چاپی (اختیاری)</p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="brochure-teacher-name" className="text-[11px] text-muted-foreground">نام دبیر</Label>
                <Input
                  id="brochure-teacher-name"
                  value={teacherName}
                  onChange={(e) => setTeacherName(e.target.value)}
                  placeholder="مثلاً استاد رضایی"
                  maxLength={48}
                  className="min-h-10 bg-card text-xs"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="brochure-school-name" className="text-[11px] text-muted-foreground">نام مدرسه یا کلاس</Label>
                <Input
                  id="brochure-school-name"
                  value={schoolOrClass}
                  onChange={(e) => setSchoolOrClass(e.target.value)}
                  placeholder="مثلاً زبان دهم — کلاس ۲۰۱"
                  maxLength={48}
                  className="min-h-10 bg-card text-xs"
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="brochure-class-code" className="text-[11px] text-muted-foreground">
                کد ۶رقمی کلاس مجازی (با کیبورد فارسی یا انگلیسی)
              </Label>
              <Input
                id="brochure-class-code"
                value={classCode}
                onChange={(e) => setClassCode(sanitizeClassCodeInput(e.target.value))}
                placeholder="مثلاً 482915"
                inputMode="numeric"
                autoComplete="off"
                maxLength={6}
                dir="ltr"
                className="min-h-10 bg-card text-center font-mono text-sm font-bold tabular-nums tracking-[0.25em]"
              />
            </div>
          </div>

          <div className="flex min-w-0 items-center gap-3.5 overflow-hidden rounded-2xl border border-dashed border-primary/40 bg-primary/5 p-3.5">
            <div className="h-20 w-20 shrink-0 rounded-xl border bg-white p-1.5" aria-label="پیش‌نمایش کد QR پوستر">
              <svg viewBox={`0 0 ${miniQr.viewBoxSize} ${miniQr.viewBoxSize}`} className="h-full w-full" shapeRendering="crispEdges" role="img" aria-label="کد QR لینک دعوت">
                <rect width={miniQr.viewBoxSize} height={miniQr.viewBoxSize} fill="#ffffff" />
                <path d={miniQr.path} fill="#000000" />
              </svg>
            </div>
            <div className="min-w-0 flex-1 space-y-1 overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-primary">
                  <QrCode size={14} aria-hidden /> پیش‌نمایش QR و ساختار A4
                </span>
                {badge.classCodeDisplay && (
                  <span dir="ltr" className="rounded-sm bg-primary px-2 py-0.5 font-mono text-[11px] font-bold text-primary-foreground">
                    {badge.classCodeDisplay}
                  </span>
                )}
              </div>
              {badge.teacherLine && <p className="truncate text-[11px] font-semibold text-foreground">{badge.teacherLine}</p>}
              <p dir="ltr" className="max-w-full truncate text-left font-mono text-[11px] text-muted-foreground">{inviteUrl}</p>
            </div>
          </div>

          <Button variant="secondary" onClick={handleCopyInviteLink} className="min-h-10 w-full gap-1.5 rounded-xl text-xs font-bold print:hidden">
            {copied ? <Check size={14} className="text-emerald-600" aria-hidden /> : <Copy size={14} aria-hidden />}
            {copied ? "لینک دعوت کپی شد" : copyLabel}
          </Button>

          <div className="grid grid-cols-2 gap-2">
            <Button onClick={triggerBrochurePrint} className="min-h-11 gap-1.5 print:hidden">
              <Printer size={15} aria-hidden /> چاپ / ذخیره PDF
            </Button>
            <Button variant="outline" onClick={onClose} className="min-h-11 print:hidden">بستن</Button>
          </div>
        </DialogContent>
      </Dialog>

      {createPortal(
        <BrochurePrintSheet onClose={onClose} badge={badge} inviteUrl={inviteUrl} displayHost={displayHost} bookTitle={meta?.title} bookGrade={meta?.gradeLabel} />,
        document.body,
      )}
    </>
  );
}
