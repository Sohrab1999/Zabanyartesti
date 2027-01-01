"use client";

import { useMemo } from "react";
import { Check } from "lucide-react";
import { buildQrSvg } from "@/lib/qr-svg";
import type { TeacherBrochureBadge } from "../flashcard/print-brochure-helpers";
import {
  BROCHURE_PRINT_CSS,
  BROCHURE_REASONS,
  BROCHURE_TEACHER_STEPS,
  triggerBrochurePrint,
} from "./brochure-data";

export function BrochurePrintSheet({
  onClose,
  badge,
  inviteUrl,
  displayHost,
  bookTitle,
  bookGrade,
}: {
  onClose: () => void;
  badge?: TeacherBrochureBadge;
  inviteUrl: string;
  displayHost: string;
  bookTitle?: string;
  bookGrade?: string;
}) {
  const qr = useMemo(() => buildQrSvg(inviteUrl, 4), [inviteUrl]);
  const hasCode = Boolean(badge?.classCodeFormatted);

  return (
    <div className="print-sheet">
      <style dangerouslySetInnerHTML={{ __html: BROCHURE_PRINT_CSS }} />
      <div className="bro-page" dir="rtl" lang="fa">
        <div className="bro-controls" style={{ display: "none" }}>
          <button type="button" className="print:hidden" onClick={triggerBrochurePrint}>چاپ</button>
          <button type="button" className="print:hidden" onClick={onClose}>بستن</button>
        </div>

        <div className="bro-hero" role="banner">
          <div className="bro-hero-brand">
            <div className="bro-logo-box">
              <img src="/icons/icon-192.png" alt="نشان کتابخانه ویژن" referrerPolicy="no-referrer" />
            </div>
            <div>
              <p className="bro-title">کتابخانه ویژن</p>
              <p className="bro-subtitle">کتاب‌های تعاملی زبان انگلیسی پایه ۷ تا ۱۲ و کالوکیشن</p>
              {bookTitle && (
                <span className="bro-book-tag">
                  کتاب فعال: {bookTitle}{bookGrade ? ` (${bookGrade})` : ""}
                </span>
              )}
            </div>
          </div>
          {hasCode && (
            <div className="bro-hero-code">
              <span className="bro-hero-code-lbl">کد عضویت کلاس</span>
              <span className="bro-hero-code-num" dir="ltr">{badge?.classCodeDisplay}</span>
            </div>
          )}
        </div>

        {badge?.teacherLine && (
          <div className="bro-teacher-bar">
            <span>{badge.teacherLine}</span>
            <span>پوستر رسمی کلاس مجازی</span>
          </div>
        )}

        <div className="bro-body">
          <section className="bro-col">
            <h2 className="bro-col-title"><span className="bar" aria-hidden />چرا کتابخانه ویژن؟</h2>
            {BROCHURE_REASONS.map((reason) => (
              <p key={reason} className="bro-item">
                <span className="tick" aria-hidden><Check size={11} strokeWidth={3} /></span>
                <span>{reason}</span>
              </p>
            ))}
          </section>

          <section className="bro-col">
            <h2 className="bro-col-title"><span className="bar" aria-hidden />راهنمای معلم و دانش‌آموز</h2>
            {BROCHURE_TEACHER_STEPS.map((step) => (
              <div key={step.num} className="bro-step">
                <span className="num" aria-hidden>{step.num}</span>
                <div>
                  <p className="t">{step.title}</p>
                  <p className="d">{step.desc}</p>
                </div>
              </div>
            ))}
          </section>

          <section className="bro-col">
            <h2 className="bro-col-title"><span className="bar" aria-hidden />نصب روی گوشی</h2>
            <div className="bro-install">
              <p style={{ margin: "0 0 2mm" }}>
                <b>کروم (اندروید):</b> منوی سه‌نقطه مرورگر را بزنید و گزینهٔ{" "}
                <bdi className="bro-ltr" dir="ltr">Add to Home screen</bdi> را انتخاب کنید.
              </p>
              <p style={{ margin: 0 }}>
                <b>سافاری (آیفون):</b> دکمهٔ اشتراک پایین صفحه را بزنید و گزینهٔ{" "}
                <bdi className="bro-ltr" dir="ltr">Add to Home Screen</bdi> را انتخاب کنید.
              </p>
            </div>
            <p className="bro-item" style={{ fontSize: "8.4pt", color: "#6b7280" }}>
              پس از نصب، کتابخانه ویژن تمام‌صفحه باز می‌شود و در محیط بدون اینترنت مدرسه هم کار می‌کند.
            </p>
          </section>
        </div>

        <section className="bro-qr-band">
          <div className="bro-qr-copy">
            <h2 className="bro-qr-title">
              {badge?.isValidClassCode ? "اسکن کنید و مستقیم وارد کلاس شوید" : "با دوربین گوشی اسکن کنید و وارد کتابخانه شوید"}
            </h2>
            <p className="bro-qr-desc">
              {badge?.isValidClassCode
                ? "دوربین گوشی یا اسکنر QR را روی کد مقابل بگیرید تا فرم عضویت کلاس به‌صورت خودکار با کد ۶رقمی باز شود؛ فقط نام خود را بنویسید."
                : "دوربین گوشی را روی کد مقابل بگیرید یا نشانی زیر را در مرورگر گوشی وارد کنید تا بدون نیاز به ثبت‌نام وارد کتابخانه شوید."}
            </p>
            {hasCode && (
              <div className="bro-qr-code-row">
                <span className="lbl">کد کلاس مجازی:</span>
                <span className="val" dir="ltr">{badge?.classCodeDisplay}</span>
              </div>
            )}
            <p className="bro-url-row">
              نشانی مستقیم: <span className="bro-url-val" dir="ltr">{inviteUrl}</span>
            </p>
          </div>
          <div className="bro-qr-frame" aria-label="کد QR ورود سریع">
            <svg viewBox={`0 0 ${qr.viewBoxSize} ${qr.viewBoxSize}`} shapeRendering="crispEdges" role="img" aria-label="کد QR لینک ورود">
              <rect width={qr.viewBoxSize} height={qr.viewBoxSize} fill="#ffffff" />
              <path d={qr.path} fill="#000000" />
            </svg>
          </div>
        </section>

        <div className="bro-foot" role="contentinfo">
          <span>کتابخانه ویژن — رایگان، امن و آفلاین ویژه مدارس ایران</span>
          <span className="en" dir="ltr">{displayHost}</span>
        </div>
      </div>
    </div>
  );
}
