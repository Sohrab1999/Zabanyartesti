"use client";

import { useState } from "react";
import { ArrowLeftRight, BookOpen, Copy, Eye, EyeOff, KeyRound, Loader2, LogOut, Printer } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { BOOKS } from "@/data/books/registry";
import { fmtClock, getTeacherRecoveryPin, type ClassConnStatus, type ClassSession, type ClassState } from "@/lib/class-store";
import { openBrochureDialog } from "../flashcard/print-brochure-helpers";
import { ShareDeepLinkButton } from "../share-deep-link-button";
import { resolveClassBookLabel } from "./class-v2-helpers";
import { useTeacherTopBarActions } from "./use-teacher-dashboard";

export function TeacherTopBar({
  state, session, lastSync, connStatus = "ok",
}: {
  state: ClassState | null; session: ClassSession; lastSync: number | null; connStatus?: ClassConnStatus;
}) {
  const { confirmLeave, leaving, copyCode, switchClass, leave } = useTeacherTopBarActions(session);
  const [pinVisible, setPinVisible] = useState(false);
  const recoveryPin = getTeacherRecoveryPin(session);
  const bookLabel = resolveClassBookLabel(state?.classroom.book);

  async function copyRecoveryPin() {
    try {
      await navigator.clipboard.writeText(recoveryPin);
      toast.success("پین بازیابی معلم کپی شد — در جای امن نگه دار");
    } catch {
      toast.error("کپی نشد — پین را دستی یادداشت کن");
    }
  }

  return (
    <header className="rise-in flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card p-4">
      <div className="min-w-0 space-y-1">
        <h1 className="truncate text-lg font-bold tracking-tight text-foreground">
          {state?.classroom.name ?? session.name ?? "کلاس من"}
        </h1>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1 font-medium text-foreground/85">
            <BookOpen size={12} className="text-primary" aria-hidden /> {bookLabel}
          </span>
          {lastSync !== null && (
            <>
              <span aria-hidden>·</span>
              <span className="tabular-nums">به‌روزرسانی: {fmtClock(lastSync)}</span>
            </>
          )}
          {connStatus !== "ok" && (
            <>
              <span aria-hidden>·</span>
              <span role="status" aria-live="polite" className="font-semibold text-amber-700 dark:text-amber-400">
                {connStatus === "offline" ? "اتصال قطع است" : "در حال اتصال مجدد…"}
              </span>
            </>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5 rounded-xl border border-dashed border-primary/45 bg-primary/5 px-3 py-1.5">
          <span dir="ltr" className="font-en text-xl font-bold tabular-nums tracking-[0.28em] text-primary sm:text-2xl" aria-label={`کد کلاس ${session.code}`}>
            {session.code}
          </span>
          <Button type="button" variant="ghost" size="sm" onClick={() => void copyCode()} className="min-h-9 gap-1 rounded-lg px-2 text-xs font-semibold text-primary" aria-label="کپی کد کلاس">
            <Copy size={14} aria-hidden /> کپی کد
          </Button>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-amber-500/35 bg-amber-500/8 px-2.5 py-1.5" title="پین بازیابی معلم برای امنیت نمایش روی پروژکتور به‌صورت پیش‌فرض مخفی است">
          <KeyRound size={14} className="shrink-0 text-amber-700 dark:text-amber-400" aria-hidden />
          <span className="text-[11px] font-semibold text-amber-800 dark:text-amber-300">پین معلم:</span>
          <span dir="ltr" className="font-en min-w-[72px] text-center text-xs font-bold tabular-nums tracking-widest text-amber-900 dark:text-amber-200" aria-label={pinVisible ? `پین بازیابی معلم ${recoveryPin}` : "پین بازیابی معلم مخفی است"}>
            {pinVisible ? recoveryPin : "••••••••"}
          </span>
          <Button type="button" variant="ghost" size="sm" onClick={() => setPinVisible((v) => !v)} className="min-h-8 gap-1 rounded-lg px-2 text-[11px] font-semibold text-amber-800 hover:bg-amber-500/20 dark:text-amber-300" aria-pressed={pinVisible} aria-label={pinVisible ? "مخفی کردن پین بازیابی معلم" : "نمایش پین بازیابی معلم"}>
            {pinVisible ? <EyeOff size={13} aria-hidden /> : <Eye size={13} aria-hidden />}
            {pinVisible ? "مخفی" : "نمایش"}
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => void copyRecoveryPin()} className="min-h-8 gap-1 rounded-lg px-2 text-[11px] font-semibold text-amber-800 hover:bg-amber-500/20 dark:text-amber-300" aria-label="کپی پین بازیابی معلم">
            <Copy size={12} aria-hidden /> کپی
          </Button>
        </div>

        <ShareDeepLinkButton
          link={{
            book: BOOKS.find((b) => b.id === state?.classroom.book)?.id,
            view: "class",
            classCode: session.code,
          }}
          label="لینک عضویت"
          shareTitle={`عضویت در کلاس ${state?.classroom.name ?? session.name ?? "مجازی"}`}
          shareText={`برای ورود مستقیم به کلاس (کد ${session.code}) روی این لینک بزنید:`}
          ariaLabel="اشتراک‌گذاری لینک عضویت مستقیم کلاس"
        />

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            openBrochureDialog({
              schoolOrClass: state?.classroom.name ?? session.name ?? "",
              classCode: session.code,
            })
          }
          className="min-h-10 gap-1.5 rounded-lg px-3 text-xs font-semibold"
          aria-label="چاپ پوستر کلاس و لینک دعوت QR"
        >
          <Printer size={14} aria-hidden /> پوستر کلاس
        </Button>

        <Button type="button" variant="outline" size="sm" onClick={switchClass} className="min-h-10 gap-1.5 rounded-lg px-3 text-xs font-semibold" aria-label="جابه‌جایی یا مدیریت سایر کلاس‌ها">
          <ArrowLeftRight size={14} aria-hidden /> کلاس‌های من
        </Button>

        <Button
          type="button" variant="ghost" size="sm" disabled={leaving} onClick={() => void leave()}
          className={cn("min-h-10 gap-1.5 rounded-lg px-3 text-xs font-semibold", confirmLeave ? "bg-amber-500/15 text-amber-700 hover:bg-amber-500/25 dark:text-amber-400" : "text-muted-foreground hover:bg-muted")}
          aria-label={confirmLeave ? "تأیید حذف کلاس" : "حذف کامل کلاس"}
        >
          {leaving ? <Loader2 size={15} className="animate-spin" aria-hidden /> : <LogOut size={15} aria-hidden />}
          {confirmLeave ? "تأیید حذف (کلیک دوم)" : "حذف کلاس"}
        </Button>
      </div>
    </header>
  );
}
