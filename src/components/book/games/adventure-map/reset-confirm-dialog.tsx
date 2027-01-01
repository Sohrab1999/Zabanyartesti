"use client";

/**
 * reset-confirm-dialog — دیالوگ تأیید داخلی پیش از پاک‌کردن پیشرفت کمپین «نقشه ماجراجویی».
 * جایگزین پاک‌کردن یک‌کلیکی بدون هشدار و بدون استفاده از `window.confirm`.
 */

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
import { faNum } from "../shared";

export interface ResetConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  doneCount: number;
  totalStars: number;
  title?: string;
}

export function ResetConfirmDialog({
  open,
  onOpenChange,
  onConfirm,
  doneCount,
  totalStars,
  title = "پیشرفت این نقشه پاک شود؟",
}: ResetConfirmDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader className="text-center sm:text-right">
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>
            تا این لحظه {faNum(doneCount)} مرحله و {faNum(totalStars)} ستاره ثبت شده است. با شروع از
            اول، مسیر فعلی پاک می‌شود و دوباره از مرحلهٔ ۱ شروع می‌کنی (رکورد بهترین ستاره‌ات حفظ
            می‌شود).
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="sm:justify-start">
          <AlertDialogCancel className="min-h-11">انصراف، پیشرفت بماند</AlertDialogCancel>
          <AlertDialogAction
            className="min-h-11 bg-destructive text-destructive-foreground shadow-xs hover:bg-destructive/90"
            onClick={onConfirm}
          >
            آره، از اول شروع کن
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
