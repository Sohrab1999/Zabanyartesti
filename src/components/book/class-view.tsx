"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Backpack, GraduationCap, School } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn, faNum } from "@/lib/utils";
import { useClassSession } from "@/lib/class-store";
import {
  consumePendingClassInvite,
  OPEN_CLASS_INVITE_EVENT,
  peekPendingClassInvite,
} from "@/lib/class-invite-store";
import { TeacherDashboard } from "./class/teacher-dashboard";
import { StudentView } from "./class/student-view";
import { StudentForm, TeacherForm } from "./class/class-role-forms";

type RoleChoice = "teacher" | "student" | null;

export function ClassView() {
  const session = useClassSession();
  const activeCode = session?.code ?? null;

  useEffect(() => {
    if (!activeCode) return;
    const handle = () => {
      const invited = consumePendingClassInvite();
      if (!invited) return;
      if (invited === activeCode) {
        toast.info(`هم‌اکنون عضو کلاس ${faNum(invited)} هستی`);
      } else {
        toast.info(`کد دعوت کلاس ${faNum(invited)} دریافت شد؛ برای ورود، ابتدا از کلاس فعلی خارج شو`);
      }
    };
    handle();
    window.addEventListener(OPEN_CLASS_INVITE_EVENT, handle);
    return () => window.removeEventListener(OPEN_CLASS_INVITE_EVENT, handle);
  }, [activeCode]);

  if (session?.role === "teacher") return <TeacherDashboard key={session.code} />;
  if (session?.role === "student") return <StudentView key={session.code} />;
  return <ClassLanding />;
}

function ClassLanding() {
  const [inviteCode, setInviteCode] = useState<string | null>(() => peekPendingClassInvite());
  const [choice, setChoice] = useState<RoleChoice>(() => (peekPendingClassInvite() ? "student" : null));

  useEffect(() => {
    const applyInvite = () => {
      const code = consumePendingClassInvite();
      if (!code) return;
      setInviteCode(code);
      setChoice("student");
    };
    applyInvite();
    window.addEventListener(OPEN_CLASS_INVITE_EVENT, applyInvite);
    return () => window.removeEventListener(OPEN_CLASS_INVITE_EVENT, applyInvite);
  }, []);

  return (
    <div className="space-y-5">
      <header className="space-y-1.5 text-center">
        <h1 className="flex items-center justify-center gap-2 text-xl font-bold tracking-tight">
          <School size={20} className="text-primary" aria-hidden />
          کلاس مجازی
        </h1>
        <p className="text-xs leading-5 text-muted-foreground">
          معلم کلاس می‌سازد و دانش‌آموزها با کد ۶رقمی وارد می‌شوند — بدون ایمیل، امن برای مدرسه
        </p>
      </header>

      {choice === null ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <RoleCard
            title="معلم هستم"
            desc="کلاس بساز، تکلیف با مهلت تعیین کن و آزمون زنده برگزار کن"
            icon={GraduationCap}
            accentClass="bg-primary/10 text-primary"
            hoverClass="hover:border-primary/50 hover:shadow-primary/10"
            onClick={() => setChoice("teacher")}
            className="rise-in rise-in-1"
          />
          <RoleCard
            title="دانش‌آموز هستم"
            desc="با کد ۶رقمی معلم وارد کلاس شو و تکالیف و آزمون زنده را دنبال کن"
            icon={Backpack}
            accentClass="bg-amber-500/12 text-amber-700 dark:text-amber-400"
            hoverClass="hover:border-amber-500/50 hover:shadow-amber-500/10"
            onClick={() => setChoice("student")}
            className="rise-in rise-in-2"
          />
        </div>
      ) : (
        <Card className="rise-in mx-auto max-w-md md:max-w-lg">
          <CardContent className="space-y-4 p-5">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="-mx-2 min-h-9 gap-1.5 text-xs font-semibold text-muted-foreground"
              onClick={() => {
                setChoice(null);
                setInviteCode(null);
              }}
            >
              <ArrowRight size={15} aria-hidden /> بازگشت
            </Button>
            {choice === "teacher" ? (
              <TeacherForm />
            ) : (
              <StudentForm key={inviteCode ?? "manual"} initialCode={inviteCode ?? undefined} />
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function RoleCard({
  title,
  desc,
  icon: Icon,
  accentClass,
  hoverClass,
  className,
  onClick,
}: {
  title: string;
  desc: string;
  icon: React.ComponentType<{ size?: number | string; className?: string }>;
  accentClass: string;
  hoverClass: string;
  className?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group rounded-2xl border bg-card p-6 text-right shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
        hoverClass,
        className,
      )}
      aria-label={title}
    >
      <div className="flex items-start gap-4">
        <span
          className={cn(
            "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105",
            accentClass,
          )}
        >
          <Icon size={24} aria-hidden />
        </span>
        <div className="min-w-0 space-y-1">
          <p className="text-base font-bold text-foreground">{title}</p>
          <p className="text-xs leading-relaxed text-muted-foreground">{desc}</p>
        </div>
      </div>
    </button>
  );
}
