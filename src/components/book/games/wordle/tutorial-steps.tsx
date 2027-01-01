"use client";

import { Infinity as InfinityIcon, Palette, Target } from "lucide-react";
import type { TutorialStep } from "../kit/tutorial-overlay";

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    icon: <Target size={24} />,
    title: "واژهٔ پنهان را حدس بزن",
    text: "در ۶ حدس، واژهٔ پنهان را پیدا کن: هر حدس باید واژه‌ای واقعی از واژگان همین کتاب باشد. بعد از حدس سوم سرنخ معنی و تصویر باز می‌شود!",
  },
  {
    icon: <Palette size={24} />,
    title: "رنگ حروف راهنمای توست",
    text: "سبز یعنی حرف در جای درست است؛ زرد یعنی حرف هست ولی جای دیگری؛ خاکستری یعنی در واژه نیست.",
  },
  {
    icon: <InfinityIcon size={24} />,
    title: "دو حالت، سه سطح",
    text: "«روزانه» هر روز یک واژهٔ ۵حرفی برای همه دارد. در «بی‌نهایت» طول واژه را انتخاب کن: ۴، ۵ یا ۶ حرفی — رکورد هر سطح جدا ثبت می‌شود.",
  },
];
