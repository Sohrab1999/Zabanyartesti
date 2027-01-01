"use client";

import { useEffect, useRef, useState } from "react";
import { Backpack, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { readUserName } from "@/lib/name-store";
import { safeReadJson } from "@/lib/safe-json";
import { getClassKey, readApiError, setClassSession, toEnDigits } from "@/lib/class-store";

export function StudentForm({ initialCode }: { initialCode?: string } = {}) {
  const [code, setCode] = useState(() =>
    initialCode ? toEnDigits(initialCode).replace(/\D/g, "").slice(0, 6) : "",
  );
  const [displayName, setDisplayName] = useState(readUserName());
  const [busy, setBusy] = useState(false);
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!initialCode) return;
    const id = requestAnimationFrame(() => nameInputRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [initialCode]);

  async function submit() {
    const c = toEnDigits(code).trim();
    const d = displayName.trim().replace(/\s+/g, " ");
    if (c.length !== 6) return void toast.error("کد کلاس باید ۶ رقم باشد");
    if (!d) return void toast.error("نام نمایشی‌ات را بنویس");
    setBusy(true);
    try {
      const res = await fetch("/api/class/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: c, studentKey: getClassKey(), displayName: d }),
      });
      if (res.ok) {
        const state = await safeReadJson<{ classroom?: { code: string; name: string } }>(res);
        if (!state?.classroom?.code) {
          toast.error("پاسخ سرور نامعتبر بود");
          return;
        }
        setClassSession({ code: state.classroom.code, role: "student", key: getClassKey(), name: d });
        toast.success(`به کلاس «${state.classroom.name}» خوش آمدی`);
      } else {
        toast.error(await readApiError(res, "پیوستن به کلاس ممکن نشد — کد را چک کن"));
      }
    } catch {
      toast.error("ارتباط با سرور برقرار نشد");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); void submit(); }}>
      <div className="flex items-center gap-2">
        <Backpack size={18} className="text-primary" aria-hidden />
        <h2 className="text-base font-bold">پیوستن به کلاس</h2>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="class-code" className="text-xs text-muted-foreground">کد ۶رقمی کلاس</Label>
        <Input
          id="class-code"
          value={code}
          onChange={(e) => setCode(toEnDigits(e.target.value).replace(/\D/g, "").slice(0, 6))}
          inputMode="numeric"
          autoComplete="off"
          dir="ltr"
          className="font-en h-14 text-center text-2xl font-bold tabular-nums tracking-[0.35em]"
          placeholder="000000"
          aria-describedby="class-code-hint"
        />
        <p id="class-code-hint" className="text-center text-[11px] text-muted-foreground">
          {initialCode
            ? "کد کلاس از لینک دعوت وارد شد — نام نمایشی‌ات را بنویس و وارد شو"
            : "کد ۶رقمی را از معلم دریافت کن"}
        </p>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="student-name" className="text-xs">نام نمایشی</Label>
        <Input
          ref={nameInputRef}
          id="student-name"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="مثلاً آرش"
          maxLength={40}
          className="min-h-11"
        />
      </div>
      <Button type="submit" disabled={busy} className="min-h-11 w-full gap-2 rounded-lg font-semibold">
        {busy ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <Backpack size={16} aria-hidden />}
        {busy ? "در حال ورود…" : "پیوستن به کلاس"}
      </Button>
    </form>
  );
}
