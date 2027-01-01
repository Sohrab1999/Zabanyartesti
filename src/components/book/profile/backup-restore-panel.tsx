"use client";

import { useRef } from "react";
import { HardDriveDownload, FileDown, FileSpreadsheet, ShieldCheck, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getActiveBookSnapshot } from "@/lib/book-storage";
import {
  collectBackup, downloadBackupJson, parseBackup, restoreBackup,
  toAttemptsCsv, toProgressCsv, type ServerBackupSection,
} from "@/lib/progress-backup";
import { toast } from "sonner";
import { summarizeLocalBackupHealth } from "./profile-studio-helpers";

export function buildExportFilename(
  suffix: "backup.json" | "attempts.csv" | "progress.csv",
  bookId = getActiveBookSnapshot(),
): string {
  const prefix = bookId && bookId.trim() ? bookId.trim() : "english-platform";
  return `${prefix}-${suffix}`;
}

function downloadText(filename: string, text: string, mime: string) {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function BackupRestorePanel({
  status,
}: {
  status: "authenticated" | "loading" | "unauthenticated";
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const health = summarizeLocalBackupHealth(
    typeof window !== "undefined" ? collectBackup().data : {},
    status === "authenticated",
  );

  async function exportProgress() {
    try {
      const backup = collectBackup();
      const filename = buildExportFilename("backup.json");
      if (status === "authenticated") {
        try {
          const res = await fetch("/api/export", { cache: "no-store" });
          if (res.ok) {
            const j = (await res.json().catch(() => null)) as { server?: ServerBackupSection } | null;
            if (j?.server) backup.server = j.server;
            downloadBackupJson(backup, filename);
            toast.success("خروجی کامل (پیشرفت دستگاه + حسابت) دانلود شد 📤");
            return;
          }
          if (res.status === 401) toast.info("برای خروجی کامل وارد شو — این فایل فقط پیشرفت همین دستگاه است");
          else toast.error("دریافت بخش حساب ممکن نشد — فایل محلی دانلود شد");
        } catch {
          toast.error("اتصال ممکن نشد — فایل محلی دانلود شد");
        }
      } else {
        toast.info("برای خروجی کامل وارد شو — این فایل فقط پیشرفت همین دستگاه است");
      }
      downloadBackupJson(backup, filename);
    } catch {
      toast.error("ساخت فایل پشتیبان ممکن نشد");
    }
  }

  async function exportAttemptsCsv() {
    if (status !== "authenticated") {
      toast.info("آزمون‌ها روی حسابت ذخیره می‌شوند — برای گرفتن CSV اول وارد شو");
      return;
    }
    try {
      const res = await fetch("/api/export", { cache: "no-store" });
      if (!res.ok) {
        toast.error(res.status === 401 ? "برای گرفتن CSV اول وارد شو" : "دریافت آزمون‌ها ممکن نشد");
        return;
      }
      const j = (await res.json().catch(() => null)) as { server?: { attempts?: unknown[] } } | null;
      const attempts = Array.isArray(j?.server?.attempts) ? j.server.attempts : [];
      if (attempts.length === 0) {
        toast.info("هنوز آزمونی روی حسابت ثبت نشده");
        return;
      }
      downloadText(buildExportFilename("attempts.csv"), toAttemptsCsv(attempts), "text/csv;charset=utf-8");
      toast.success(`CSV ${attempts.length.toLocaleString("fa-IR")} آزمون دانلود شد`);
    } catch {
      toast.error("اتصال ممکن نشد");
    }
  }

  function exportProgressCsv() {
    const backup = collectBackup();
    const rows = Object.keys(backup.data).length;
    if (rows === 0) {
      toast.info("هنوز دادهٔ پیشرفتی روی این دستگاه نیست");
      return;
    }
    downloadText(buildExportFilename("progress.csv"), toProgressCsv(backup.data), "text/csv;charset=utf-8");
    toast.success(`CSV ${rows.toLocaleString("fa-IR")} ردیف پیشرفت دانلود شد`);
  }

  async function importProgress(file: File) {
    try {
      const text = await file.text();
      const res = parseBackup(text);
      if (!res.ok) { toast.error(res.error ?? "فایل پشتیبان معتبر نیست"); return; }
      const count = restoreBackup(res.entries);

      if (res.server) {
        if (status === "authenticated") {
          const tid = toast.loading("در حال بازگردانی بخش حسابت روی سرور…");
          try {
            const r = await fetch("/api/import", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ server: res.server }),
              signal: AbortSignal.timeout?.(20000),
            });
            const j = (await r.json().catch(() => null)) as
              | { ok?: boolean; error?: string; imported?: { progress?: number; attempts?: number; reviewStates?: number } }
              | null;
            toast.dismiss(tid);
            if (r.ok && j?.ok) {
              const imp = j.imported ?? {};
              toast.success(
                `${(imp.progress ?? 0).toLocaleString("fa-IR")} ردیف پیشرفت، ${(imp.attempts ?? 0).toLocaleString("fa-IR")} آزمون، ${(imp.reviewStates ?? 0).toLocaleString("fa-IR")} کارت مرور از رَش وارد شد`,
              );
            } else {
              toast.error(r.status === 400 ? "فایل پشتیبان معتبر نیست" : (j?.error ?? "بازگردانی حسابت ممکن نشد"));
            }
          } catch {
            toast.dismiss(tid);
            toast.error("اتصال ممکن نشد — بخش حساب وارد نشد ولی پیشرفت دستگاه بازیابی شد");
          }
        } else {
          toast.warning("بخش حسابت داخل فایل است؛ برای بازگردانی آن وارد شو");
        }
      }

      toast.success(`${count.toLocaleString("fa-IR")} بخش پیشرفت بازیابی شد — صفحه رفرش می‌شود…`);
      setTimeout(() => window.location.reload(), 900);
    } catch {
      toast.error("خواندن فایل ممکن نشد");
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <HardDriveDownload size={15} />
        </span>
        <div>
          <p className="text-[13px] font-black">پشتیبان پیشرفت</p>
          <p className="text-[11px] leading-5 text-muted-foreground">
            واژه‌ها، ستاره‌ها، SRS، زنجیره و چالش‌ها — و با ورود، آزمون‌ها و حسابت هم در یک فایل JSON.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 rounded-xl border bg-muted/35 px-3 py-2 text-[11px]">
        <span className="inline-flex items-center gap-1.5 font-bold text-foreground">
          <ShieldCheck size={14} className="text-emerald-600 dark:text-emerald-400" aria-hidden />
          {health.totalKeys.toLocaleString("fa-IR")} بخش پیشرفت ({health.booksCount.toLocaleString("fa-IR")} کتاب)
        </span>
        <span className="text-[10px] text-muted-foreground">{health.cloudCoverageLabel}</span>
      </div>

      <Button size="sm" onClick={() => void exportProgress()} className="w-full gap-1.5">
        <FileDown size={14} /> دریافت خروجی کامل 📤
      </Button>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" size="sm" onClick={() => void exportAttemptsCsv()} className="gap-1.5">
          <FileSpreadsheet size={14} /> آزمون‌ها CSV
        </Button>
        <Button variant="outline" size="sm" onClick={exportProgressCsv} className="gap-1.5">
          <FileSpreadsheet size={14} /> پیشرفت CSV
        </Button>
      </div>
      <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()} className="w-full gap-1.5">
        <Upload size={14} /> بازیابی از فایل پشتیبان
      </Button>
      <input
        ref={fileRef} type="file" accept="application/json,.json" className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) void importProgress(f); e.target.value = ""; }}
        aria-label="انتخاب فایل پشتیبان"
      />
    </div>
  );
}
