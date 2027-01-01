"use client";

import { useState } from "react";
import { BookOpen, GraduationCap, KeyRound, Loader2, School } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { BOOKS } from "@/data/books/registry";
import type { BookId } from "@/data/books/types";
import { readUserName } from "@/lib/name-store";
import { useBook } from "@/lib/book-context";
import { safeReadJson } from "@/lib/safe-json";
import { getTeacherRecoveryPin, readApiError, setClassSession, useOwnedTeacherClasses } from "@/lib/class-store";
import { TeacherRecoverForm } from "./teacher-recover-form";
import { StudentForm } from "./student-join-form";

export { StudentForm };

const AVAILABLE_BOOKS = BOOKS.filter((b) => b.available);

export function TeacherForm() {
  const { bookId } = useBook();
  const ownedClasses = useOwnedTeacherClasses();
  const [mode, setMode] = useState<"create" | "recover">("create");
  const [name, setName] = useState("");
  const [teacherName, setTeacherName] = useState(readUserName());
  const [selectedBook, setSelectedBook] = useState<BookId>(bookId ?? "vision-one");
  const [busy, setBusy] = useState(false);

  async function submit() {
    const n = name.trim().replace(/\s+/g, " ");
    const t = teacherName.trim().replace(/\s+/g, " ");
    if (n.length < 2 || n.length > 60) return void toast.error("نام کلاس باید ۲ تا ۶۰ نویسه باشد");
    if (!t) return void toast.error("نام معلم را بنویس");
    setBusy(true);
    try {
      const res = await fetch("/api/class", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: n, teacherName: t, book: selectedBook }),
      });
      if (res.status === 201) {
        const j = await safeReadJson<{ code: string; teacherKey: string; recoveryPin?: string; name: string }>(res);
        if (!j?.code || !j?.teacherKey) { toast.error("پاسخ سرور نامعتبر بود"); return; }
        const pin = j.recoveryPin ?? getTeacherRecoveryPin(j.teacherKey);
        setClassSession({ code: j.code, role: "teacher", key: j.teacherKey, name: j.name, recoveryPin: pin });
        toast.success(`کلاس ساخته شد — کد کلاس: ${j.code}`);
      } else {
        toast.error(await readApiError(res, "ساخت کلاس ممکن نشد — دوباره تلاش کن"));
      }
    } catch {
      toast.error("ارتباط با سرور برقرار نشد");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      {ownedClasses.length > 0 && (
        <div className="space-y-2 rounded-xl border border-primary/25 bg-primary/5 p-3.5" aria-label="کلاس‌های قبلی معلم">
          <p className="flex items-center gap-1.5 text-xs font-bold text-primary">
            <KeyRound size={14} aria-hidden /> کلاس‌های ذخیره‌شدهٔ تو (ورود سریع)
          </p>
          <div className="space-y-1.5">
            {ownedClasses.map((c) => {
              const pin = getTeacherRecoveryPin(c);
              return (
                <div key={c.code} className="flex items-center justify-between gap-2 rounded-lg border bg-card px-3 py-2">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-foreground">{c.name}</p>
                    <p className="mt-0.5 text-[11px] tabular-nums text-muted-foreground">
                      کد: <span dir="ltr" className="font-en font-semibold text-foreground">{c.code}</span>
                    </p>
                  </div>
                  <Button
                    type="button" size="sm" className="min-h-9 shrink-0 rounded-lg text-xs font-semibold"
                    onClick={() => {
                      setClassSession({ code: c.code, role: "teacher", key: c.key, name: c.name, recoveryPin: pin });
                      toast.success(`وارد مدیریت کلاس «${c.name}» شدی`);
                    }}
                  >
                    ورود به داشبورد
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-muted/60 p-1" role="tablist" aria-label="حالت ورود معلم">
        <Button type="button" role="tab" aria-selected={mode === "create"} variant={mode === "create" ? "default" : "ghost"} size="sm" onClick={() => setMode("create")} className="min-h-9 rounded-lg text-xs font-semibold">
          ساخت کلاس جدید
        </Button>
        <Button type="button" role="tab" aria-selected={mode === "recover"} variant={mode === "recover" ? "default" : "ghost"} size="sm" onClick={() => setMode("recover")} className="min-h-9 rounded-lg text-xs font-semibold">
          بازیابی کلاس قبلی
        </Button>
      </div>

      {mode === "recover" ? (
        <TeacherRecoverForm onBackToCreate={() => setMode("create")} />
      ) : (
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); void submit(); }}>
          <div className="flex items-center gap-2">
            <GraduationCap size={18} className="text-primary" aria-hidden />
            <h2 className="text-base font-bold">ساخت کلاس جدید</h2>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="class-name" className="text-xs">نام کلاس</Label>
            <Input id="class-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="مثلاً زبان دهم — کلاس ۲۰۱" maxLength={60} className="min-h-11" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="class-teacher-name" className="text-xs">نام معلم</Label>
            <Input id="class-teacher-name" value={teacherName} onChange={(e) => setTeacherName(e.target.value)} placeholder="مثلاً خانم احمدی" maxLength={40} className="min-h-11" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="class-book" className="flex items-center gap-1.5 text-xs">
              <BookOpen size={13} className="text-primary" aria-hidden /> کتاب درسی کلاس
            </Label>
            <select
              id="class-book" value={selectedBook} onChange={(e) => setSelectedBook(e.target.value as BookId)}
              className="min-h-11 w-full rounded-lg border border-input bg-card px-3 text-xs font-medium text-foreground shadow-xs outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-primary/30"
            >
              {AVAILABLE_BOOKS.map((b) => <option key={b.id} value={b.id}>{b.title} — {b.gradeLabel}</option>)}
            </select>
          </div>
          <Button type="submit" disabled={busy} className="min-h-11 w-full gap-2 rounded-lg font-semibold">
            {busy ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <School size={16} aria-hidden />}
            {busy ? "در حال ساخت…" : "ساخت کلاس"}
          </Button>
          <p className="text-center text-[11px] leading-5 text-muted-foreground">
            پس از ساخت، کد ۶رقمی برای دانش‌آموزان و پین بازیابی ۸کاراکتری محافظت‌شده برای معلم ایجاد می‌شود.
          </p>
        </form>
      )}
    </div>
  );
}
