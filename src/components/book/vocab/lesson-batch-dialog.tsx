"use client";

import { useState } from "react";
import { CheckCheck, RotateCcw } from "lucide-react";
import { toast } from "sonner";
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
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { setManyLearned } from "@/lib/learned-store";
import { cn, faNum } from "@/lib/utils";

interface LessonBatchDialogProps {
  scopeLabel: string;
  words: readonly string[];
  learnedCount: number;
}

type BatchAction = "mark-all" | "reset-all";

/**
 * کنترل کم‌مزاحمت اقدام دسته‌ای درس (نشان‌گذاری یا بازنشانی یادگیری با تأییدیهٔ AlertDialog — فاز ۴-۴).
 */
export function LessonBatchDialog({ scopeLabel, words, learnedCount }: LessonBatchDialogProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<BatchAction | null>(null);
  const total = words.length;
  const unlearnedCount = Math.max(0, total - learnedCount);

  if (total === 0) return null;

  const confirmBatch = () => {
    if (!pendingAction) return;
    if (pendingAction === "mark-all") {
      const changed = setManyLearned(words, true);
      toast.success(`${faNum(changed)} واژه در «${scopeLabel}» به‌عنوان یادگرفته ثبت شد.`);
    } else {
      const changed = setManyLearned(words, false);
      toast.success(`وضعیت یادگیری ${faNum(changed)} واژه در «${scopeLabel}» بازنشانی شد.`);
    }
    setPendingAction(null);
  };

  return (
    <>
      <Popover open={menuOpen} onOpenChange={setMenuOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-label="مدیریت دسته‌ای وضعیت یادگیری این بخش"
            className={cn(
              "inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
              menuOpen ? "border-primary/50 bg-primary/10 text-primary" : "border-border bg-card text-muted-foreground hover:bg-muted/70 hover:text-foreground",
            )}
          >
            <CheckCheck size={14} className="shrink-0 text-primary" aria-hidden />
            <span>مدیریت درس</span>
          </button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-64 space-y-1.5 rounded-xl p-2 text-right">
          <p className="px-2 py-1 text-[11px] font-bold text-muted-foreground tabular-nums">
            {scopeLabel} · {faNum(learnedCount)} از {faNum(total)} یادگرفته
          </p>
          <button
            type="button"
            disabled={unlearnedCount === 0}
            onClick={() => { setMenuOpen(false); setPendingAction("mark-all"); }}
            className="flex min-h-10 w-full items-center gap-2 rounded-lg px-2.5 text-right text-xs font-bold text-foreground transition-colors hover:bg-emerald-500/10 hover:text-emerald-700 disabled:opacity-40 dark:hover:text-emerald-300"
          >
            <CheckCheck size={14} className="shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden />
            <span className="tabular-nums">ثبت همه به‌عنوان یادگرفته ({faNum(unlearnedCount)})</span>
          </button>
          <button
            type="button"
            disabled={learnedCount === 0}
            onClick={() => { setMenuOpen(false); setPendingAction("reset-all"); }}
            className="flex min-h-10 w-full items-center gap-2 rounded-lg px-2.5 text-right text-xs font-bold text-foreground transition-colors hover:bg-rose-500/10 hover:text-rose-700 disabled:opacity-40 dark:hover:text-rose-300"
          >
            <RotateCcw size={14} className="shrink-0 text-rose-600 dark:text-rose-400" aria-hidden />
            <span className="tabular-nums">بازنشانی یادگرفته‌های این بخش ({faNum(learnedCount)})</span>
          </button>
        </PopoverContent>
      </Popover>

      <AlertDialog open={pendingAction !== null} onOpenChange={(open) => { if (!open) setPendingAction(null); }}>
        <AlertDialogContent dir="rtl" className="text-right">
          <AlertDialogHeader className="text-right sm:text-right">
            <AlertDialogTitle className="text-base font-black">
              {pendingAction === "mark-all" ? "ثبت همهٔ واژگان به‌عنوان یادگرفته؟" : "بازنشانی وضعیت یادگیری این بخش؟"}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs leading-6 tabular-nums">
              {pendingAction === "mark-all"
                ? `${faNum(unlearnedCount)} واژهٔ یادگرفته‌نشده در «${scopeLabel}» به‌عنوان یادگرفته علامت‌گذاری می‌شوند.`
                : `علامت یادگیری ${faNum(learnedCount)} واژه در «${scopeLabel}» پاک می‌شود تا دوباره آن‌ها را مرور کنید.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 sm:justify-start">
            <AlertDialogAction onClick={confirmBatch} className="min-h-10 text-xs font-bold">
              تأیید و اعمال
            </AlertDialogAction>
            <AlertDialogCancel className="min-h-10 text-xs font-bold">انصراف</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
