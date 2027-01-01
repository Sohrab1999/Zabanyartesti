"use client";

import { useState } from "react";
import { KeyRound, Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { readUserName } from "@/lib/name-store";
import { safeReadJson } from "@/lib/safe-json";
import { readApiError, setClassSession, toEnDigits } from "@/lib/class-store";

interface RecoverApiResponse {
  ok: boolean;
  code: string;
  name: string;
  teacherName: string;
  book?: string | null;
  teacherKey: string;
  recoveryPin: string;
}

export function TeacherRecoverForm({ onBackToCreate }: { onBackToCreate?: () => void }) {
  const [code, setCode] = useState("");
  const [teacherName, setTeacherName] = useState(readUserName());
  const [secret, setSecret] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleRecover() {
    const cleanCode = toEnDigits(code).replace(/\D/g, "").trim();
    const cleanTeacherName = teacherName.trim().replace(/\s+/g, " ");
    const cleanSecret = toEnDigits(secret).trim();

    if (cleanCode.length !== 6) return void toast.error("کد کلاس باید دقیقاً ۶ رقم باشد");
    if (cleanTeacherName.length < 2 || cleanTeacherName.length > 40) {
      return void toast.error("نام معلم را دقیقاً مطابق زمان ساخت کلاس بنویس");
    }
    if (cleanSecret.length < 8) return void toast.error("پین بازیابی ۸ کاراکتری یا کلید معلم را وارد کن");

    setBusy(true);
    try {
      const res = await fetch("/api/class/recover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: cleanCode, teacherName: cleanTeacherName, recoveryPin: cleanSecret }),
      });

      if (res.ok) {
        const data = await safeReadJson<RecoverApiResponse>(res);
        if (!data?.code || !data?.teacherKey) {
          toast.error("پاسخ سرور نامعتبر بود — دوباره تلاش کن");
          return;
        }
        setClassSession({
          code: data.code,
          role: "teacher",
          key: data.teacherKey,
          name: data.name,
          recoveryPin: data.recoveryPin,
        });
        toast.success(`کلاس «${data.name}» با موفقیت بازیابی شد`);
      } else {
        toast.error(await readApiError(res, "بازیابی کلاس ممکن نشد — کد، نام معلم و پین را بررسی کن"));
      }
    } catch {
      toast.error("ارتباط با سرور برقرار نشد");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      className="space-y-4 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4"
      onSubmit={(e) => { e.preventDefault(); void handleRecover(); }}
      aria-label="فرم بازیابی کلاس معلم در دستگاه جدید"
    >
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
          <KeyRound size={17} aria-hidden />
          <h2 className="text-base font-bold">بازیابی کلاس در دستگاه جدید</h2>
        </div>
        <p className="text-[11px] leading-5 text-muted-foreground">
          کد ۶رقمی کلاس، نام معلم و پین بازیابی ۸کاراکتری را وارد کن تا دسترسی مدیریت بازگردد.
        </p>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="recover-class-code" className="text-xs">کد ۶رقمی کلاس</Label>
        <Input
          id="recover-class-code"
          value={code}
          onChange={(e) => setCode(toEnDigits(e.target.value).replace(/\D/g, "").slice(0, 6))}
          inputMode="numeric"
          autoComplete="off"
          dir="ltr"
          placeholder="123456"
          className="font-en min-h-11 text-center text-lg font-bold tabular-nums tracking-[0.3em]"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="recover-teacher-name" className="text-xs">نام معلم (مطابق زمان ساخت)</Label>
        <Input
          id="recover-teacher-name"
          value={teacherName}
          onChange={(e) => setTeacherName(e.target.value)}
          placeholder="مثلاً خانم احمدی"
          maxLength={40}
          className="min-h-11"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="recover-teacher-pin" className="text-xs">پین بازیابی ۸کاراکتری (یا کلید معلم)</Label>
        <Input
          id="recover-teacher-pin"
          value={secret}
          onChange={(e) => setSecret(e.target.value.toUpperCase())}
          dir="ltr"
          autoComplete="off"
          placeholder="A1B2C3D4"
          maxLength={64}
          className="font-en min-h-11 text-center font-semibold tracking-widest uppercase"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <Button type="submit" disabled={busy} className="min-h-11 flex-1 gap-2 rounded-lg font-semibold">
          {busy ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <ShieldCheck size={16} aria-hidden />}
          {busy ? "در حال بازیابی…" : "بازیابی و ورود به داشبورد"}
        </Button>
        {onBackToCreate && (
          <Button type="button" variant="ghost" onClick={onBackToCreate} className="min-h-11 rounded-lg text-xs font-semibold">
            ساخت کلاس جدید
          </Button>
        )}
      </div>
    </form>
  );
}
