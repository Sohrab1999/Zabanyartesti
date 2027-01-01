"use client";

import { ArrowLeft, CheckCircle2, LogOut } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export function QuizExitDialog({
  open,
  onOpenChange,
  answeredCount,
  totalCount,
  onConfirmExit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  answeredCount: number;
  totalCount: number;
  onConfirmExit: () => void;
}) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <LogOut size={16} className="text-destructive" aria-hidden />
            خروج از آزمون در حال اجرا؟
          </AlertDialogTitle>
          <AlertDialogDescription className="leading-6">
            تا این لحظه به{" "}
            <strong className="tabular-nums text-foreground">
              {answeredCount.toLocaleString("fa-IR")} از {totalCount.toLocaleString("fa-IR")}
            </strong>{" "}
            سؤال پاسخ داده‌ای. با خروج به صفحهٔ تنظیمات، این دور نیمه‌تمام رها می‌شود و در کارنامه ثبت نخواهد شد.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>ادامهٔ آزمون</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirmExit}
            className="bg-destructive text-white hover:bg-destructive/90"
          >
            بله، خروج به تنظیمات
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function QuizFinishGuardDialog({
  open,
  onOpenChange,
  unansweredCount,
  onJumpUnanswered,
  onConfirmFinish,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  unansweredCount: number;
  onJumpUnanswered: () => void;
  onConfirmFinish: () => void;
}) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <CheckCircle2 size={16} className="text-amber-600 dark:text-amber-400" aria-hidden />
            هنوز{" "}
            <span className="tabular-nums">{unansweredCount.toLocaleString("fa-IR")}</span>{" "}
            سؤال بی‌پاسخ مانده است
          </AlertDialogTitle>
          <AlertDialogDescription className="leading-6">
            سؤالات بی‌پاسخ در محاسبهٔ درصد نمره لحاظ می‌شوند. می‌توانی مستقیم به اولین سؤال بی‌پاسخ برگردی یا همین الان آزمون را پایان دهی.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-2 sm:gap-2">
          <AlertDialogCancel onClick={onConfirmFinish}>
            ثبت و دیدن نتیجه
          </AlertDialogCancel>
          <AlertDialogAction onClick={onJumpUnanswered} className="gap-1.5">
            پرش به اولین سؤال بی‌پاسخ
            <ArrowLeft size={14} aria-hidden />
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
