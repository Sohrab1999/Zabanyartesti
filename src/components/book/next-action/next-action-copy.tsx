"use client";

import type { ReactNode } from "react";
import {
  BookOpen, CalendarCheck, CalendarRange, ClipboardList, Compass,
  Flame, Layers, NotebookPen, Radio, Target, Trophy,
} from "lucide-react";
import { fmtJalaliDate } from "@/lib/class-store";
import type { NextAction, NextActionId } from "@/lib/next-action";
import type { ViewId } from "../app-header";

export type ActionDomain =
  | "class" | "srs" | "streak" | "goal" | "mistake" | "mission" | "challenge" | "continue";

export const DOMAIN_STYLES: Record<ActionDomain, { chip: string; card: string }> = {
  class: { chip: "bg-primary/10 text-primary", card: "border-primary/40 bg-gradient-to-l from-primary/12 via-card to-accent/10" },
  streak: { chip: "bg-orange-500/15 text-orange-600 dark:text-orange-400", card: "border-orange-500/45 bg-gradient-to-l from-orange-500/14 via-orange-500/5 to-transparent" },
  goal: { chip: "bg-primary/10 text-primary", card: "border-primary/20 bg-gradient-to-l from-primary/6 via-card to-accent/8" },
  srs: { chip: "bg-accent text-accent-foreground", card: "border-accent/50 bg-gradient-to-l from-accent/25 via-card to-transparent" },
  mistake: { chip: "bg-red-500/15 text-red-600 dark:text-red-400", card: "border-red-500/40 bg-gradient-to-l from-red-500/10 via-red-500/5 to-transparent" },
  mission: { chip: "bg-violet-500/15 text-violet-600 dark:text-violet-400", card: "border-violet-500/40 bg-gradient-to-l from-violet-500/12 via-violet-500/5 to-transparent" },
  challenge: { chip: "bg-amber-500/15 text-amber-600 dark:text-amber-400", card: "border-amber-500/40 bg-gradient-to-l from-amber-500/12 via-amber-500/5 to-transparent" },
  continue: { chip: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400", card: "border-emerald-500/40 bg-gradient-to-l from-emerald-500/12 via-emerald-500/5 to-transparent" },
};

export const ACTION_META: Record<
  NextActionId,
  { icon: React.ComponentType<{ size?: number | string; className?: string }>; domain: ActionDomain }
> = {
  welcome: { icon: Compass, domain: "challenge" },
  "live-quiz": { icon: Radio, domain: "class" },
  assignment: { icon: ClipboardList, domain: "class" },
  "srs-due": { icon: Layers, domain: "srs" },
  "streak-at-risk": { icon: Flame, domain: "streak" },
  "daily-goal": { icon: Target, domain: "goal" },
  mistakes: { icon: NotebookPen, domain: "mistake" },
  mission: { icon: Trophy, domain: "mission" },
  "daily-challenge": { icon: CalendarCheck, domain: "challenge" },
  "weekly-challenge": { icon: CalendarRange, domain: "challenge" },
  continue: { icon: BookOpen, domain: "continue" },
};

const fa = (n: number): string => n.toLocaleString("fa-IR");

export interface ActionCopy {
  title: string;
  shortLabel: string;
  reason: ReactNode;
  cta: string;
  secondary?: { label: string; target: ViewId };
}

export function actionCopy(action: NextAction): ActionCopy {
  switch (action.id) {
    case "welcome":
      return {
        title: "خوش آمدی",
        shortLabel: "چالش روزانهٔ امروز",
        reason: "برای گرم‌شدن، چالش روزانهٔ امروز — ۵ سؤال کوتاه — پیشنهاد می‌شود.",
        cta: "چالش روزانهٔ امروز",
        secondary: { label: "شروع مطالعه", target: "contents" },
      };
    case "live-quiz":
      return {
        title: "آزمون زنده در جریان است",
        shortLabel: "آزمون زندهٔ کلاس",
        reason: "کلاس همین حالا آزمون زنده دارد — برای شرکت، وارد نمای کلاس شو.",
        cta: "ورود به آزمون زنده",
      };
    case "assignment": {
      const due = action.dueAt ? fmtJalaliDate(action.dueAt) : "";
      return {
        title: "تکلیف باز کلاس",
        shortLabel: action.title,
        reason: (
          <span dir="auto" className="block truncate">
            {action.title}
            {due && <span className="text-muted-foreground/70"> — مهلت: {due}</span>}
          </span>
        ),
        cta: "مشاهدهٔ تکلیف",
      };
    }
    case "srs-due":
      return {
        title: "مرور کارت‌های سررسید",
        shortLabel: `مرور ${fa(action.count)} کارت`,
        reason: `${fa(action.count)} کارت برای مرور امروز آماده است — هم‌شمار با داشبورد «مرور امروز».`,
        cta: "شروع مرور",
      };
    case "streak-at-risk": {
      const freezeNote = action.freezes > 0 ? ` (${fa(action.freezes)} محافظ یخ داری)` : "";
      return {
        title: `زنجیرهٔ ${fa(action.streakCount)} روزه در خطر است`,
        shortLabel: `حفظ زنجیرهٔ ${fa(action.streakCount)} روزه`,
        reason: `کمتر از ${fa(action.hoursLeft)} ساعت تا نیمه‌شب مانده${freezeNote} — یک تمرین کوتاه ۲ دقیقه‌ای زنجیره‌ات را حفظ می‌کند.`,
        cta: action.target === "quiz" ? "حفظ زنجیره با چالش" : "حفظ زنجیره با مرور",
      };
    }
    case "daily-goal":
      return {
        title: "هدف روزانه",
        shortLabel: `${fa(action.remaining)} امتیاز تا هدف`,
        reason: `${fa(action.remaining)} امتیاز تا هدف امروز باقی مانده — با فلش‌کارت یا تمرین کوتاه برس.`,
        cta: "تمرین واژه‌ها",
      };
    case "mistakes":
      return {
        title: "دفتر خطاها",
        shortLabel: `مرور ${fa(action.count)} خطا`,
        reason: `${fa(action.count)} خطا منتظر مرور است — با «مرور هوشمند» از دفتر حذف می‌شوند.`,
        cta: "مرور خطاها",
      };
    case "mission":
      return action.claimable
        ? {
            title: "جایزهٔ مأموریت آماده است",
            shortLabel: `جایزه: ${action.title}`,
            reason: (
              <span dir="auto" className="block truncate">
                «{action.title}» کامل شده — جایزه‌ات را از پاداش‌ها بگیر.
              </span>
            ),
            cta: "دریافت جایزه",
          }
        : {
            title: "مأموریت ناتمام",
            shortLabel: action.title,
            reason: (
              <span dir="auto" className="block truncate">
                «{action.title}» در انتظار توست.
              </span>
            ),
            cta: "دیدن مأموریت",
          };
    case "daily-challenge":
      return {
        title: "چالش روزانهٔ امروز",
        shortLabel: "چالش روزانهٔ امروز",
        reason: "۵ سؤال امروز برای همه یکسانه — آزمونش بده و جایگاهت را بساز.",
        cta: "شروع چالش",
      };
    case "weekly-challenge":
      return {
        title: "چالش هفتگی",
        shortLabel: "چالش هفتگی",
        reason: "۱۰ سؤال قطعی این هفته — تا شنبهٔ بعد فرصت داری.",
        cta: "شروع چالش",
      };
    case "continue":
      return {
        title: "ادامهٔ مطالعه",
        shortLabel: "ادامهٔ مطالعه",
        reason: "از فهرست فصل‌ها مسیر یادگیری‌ات را ادامه بده.",
        cta: "ادامهٔ مطالعه",
      };
  }
}
