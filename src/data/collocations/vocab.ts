// واژگان (کالوکیشن‌های کلیدی) ۵۰ درس — مونتاژ مستقیم از فایل‌های بازنویسی‌شدهٔ vocab-lesson-1..50
import type { VocabEntry, VocabWord } from "../types";
import { VOCAB_LESSON_1 } from "./vocab-lesson-1";
import { VOCAB_LESSON_2 } from "./vocab-lesson-2";
import { VOCAB_LESSON_3 } from "./vocab-lesson-3";
import { VOCAB_LESSON_4 } from "./vocab-lesson-4";
import { VOCAB_LESSON_5 } from "./vocab-lesson-5";
import { VOCAB_LESSON_6 } from "./vocab-lesson-6";
import { VOCAB_LESSON_7 } from "./vocab-lesson-7";
import { VOCAB_LESSON_8 } from "./vocab-lesson-8";
import { VOCAB_LESSON_9 } from "./vocab-lesson-9";
import { VOCAB_LESSON_10 } from "./vocab-lesson-10";
import { VOCAB_LESSON_11 } from "./vocab-lesson-11";
import { VOCAB_LESSON_12 } from "./vocab-lesson-12";
import { VOCAB_LESSON_13 } from "./vocab-lesson-13";
import { VOCAB_LESSON_14 } from "./vocab-lesson-14";
import { VOCAB_LESSON_15 } from "./vocab-lesson-15";
import { VOCAB_LESSON_16 } from "./vocab-lesson-16";
import { VOCAB_LESSON_17 } from "./vocab-lesson-17";
import { VOCAB_LESSON_18 } from "./vocab-lesson-18";
import { VOCAB_LESSON_19 } from "./vocab-lesson-19";
import { VOCAB_LESSON_20 } from "./vocab-lesson-20";
import { VOCAB_LESSON_21 } from "./vocab-lesson-21";
import { VOCAB_LESSON_22 } from "./vocab-lesson-22";
import { VOCAB_LESSON_23 } from "./vocab-lesson-23";
import { VOCAB_LESSON_24 } from "./vocab-lesson-24";
import { VOCAB_LESSON_25 } from "./vocab-lesson-25";
import { VOCAB_LESSON_26 } from "./vocab-lesson-26";
import { VOCAB_LESSON_27 } from "./vocab-lesson-27";
import { VOCAB_LESSON_28 } from "./vocab-lesson-28";
import { VOCAB_LESSON_29 } from "./vocab-lesson-29";
import { VOCAB_LESSON_30 } from "./vocab-lesson-30";
import { VOCAB_LESSON_31 } from "./vocab-lesson-31";
import { VOCAB_LESSON_32 } from "./vocab-lesson-32";
import { VOCAB_LESSON_33 } from "./vocab-lesson-33";
import { VOCAB_LESSON_34 } from "./vocab-lesson-34";
import { VOCAB_LESSON_35 } from "./vocab-lesson-35";
import { VOCAB_LESSON_36 } from "./vocab-lesson-36";
import { VOCAB_LESSON_37 } from "./vocab-lesson-37";
import { VOCAB_LESSON_38 } from "./vocab-lesson-38";
import { VOCAB_LESSON_39 } from "./vocab-lesson-39";
import { VOCAB_LESSON_40 } from "./vocab-lesson-40";
import { VOCAB_LESSON_41 } from "./vocab-lesson-41";
import { VOCAB_LESSON_42 } from "./vocab-lesson-42";
import { VOCAB_LESSON_43 } from "./vocab-lesson-43";
import { VOCAB_LESSON_44 } from "./vocab-lesson-44";
import { VOCAB_LESSON_45 } from "./vocab-lesson-45";
import { VOCAB_LESSON_46 } from "./vocab-lesson-46";
import { VOCAB_LESSON_47 } from "./vocab-lesson-47";
import { VOCAB_LESSON_48 } from "./vocab-lesson-48";
import { VOCAB_LESSON_49 } from "./vocab-lesson-49";
import { VOCAB_LESSON_50 } from "./vocab-lesson-50";

export const VOCAB_LESSONS = [
  { lesson: 1, label: "درس ۱ — واژه‌های خانوادگی" },
  { lesson: 2, label: "درس ۲ — روابط اجتماعی" },
  { lesson: 3, label: "درس ۳ — ظاهر و زیبایی" },
  { lesson: 4, label: "درس ۴ — شخصیت و رفتار" },
  { lesson: 5, label: "درس ۵ — احساسات" },
  { lesson: 6, label: "درس ۶ — خانه و آپارتمان" },
  { lesson: 7, label: "درس ۷ — خوراک و تغذیه" },
  { lesson: 8, label: "درس ۸ — فیلم و کتاب" },
  { lesson: 9, label: "درس ۹ — موسیقی و استعداد" },
  { lesson: 10, label: "درس ۱۰ — ورزش و افعال" },
  { lesson: 11, label: "درس ۱۱ — سلامت و بیماری" },
  { lesson: 12, label: "درس ۱۲ — کامپیوتر" },
  { lesson: 13, label: "درس ۱۳ — سیستم آموزشی" },
  { lesson: 14, label: "درس ۱۴ — انگلیسی آکادمیک" },
  { lesson: 15, label: "درس ۱۵ — کار و شغل" },
  { lesson: 16, label: "درس ۱۶ — کارآفرینی" },
  { lesson: 17, label: "درس ۱۷ — پول و مدیریت مالی" },
  { lesson: 18, label: "درس ۱۸ — سفر کاری" },
  { lesson: 19, label: "درس ۱۹ — آب و هوا" },
  { lesson: 20, label: "درس ۲۰ — شهر و زندگی" },
  { lesson: 21, label: "درس ۲۱ — طبیعت بکر" },
  { lesson: 22, label: "درس ۲۲ — جرم و جنایت" },
  { lesson: 23, label: "درس ۲۳ — قانون و عدالت" },
  { lesson: 24, label: "درس ۲۴ — جنگ و صلح" },
  { lesson: 25, label: "درس ۲۵ — مشکلات جهانی" },
  { lesson: 26, label: "درس ۲۶ — مدیریت زمان" },
  { lesson: 27, label: "درس ۲۷ — صدا و نویز" },
  { lesson: 28, label: "درس ۲۸ — اندازه و ابعاد" },
  { lesson: 29, label: "درس ۲۹ — نور و تاریکی" },
  { lesson: 30, label: "درس ۳۰ — رنگ‌ها در زبان" },
  { lesson: 31, label: "درس ۳۱ — بافت" },
  { lesson: 32, label: "درس ۳۲ — بوها و رایحه‌ها" },
  { lesson: 33, label: "درس ۳۳ — طعم و مزه" },
  { lesson: 34, label: "درس ۳۴ — آمار و اعداد" },
  { lesson: 35, label: "درس ۳۵ — حرکت و سرعت" },
  { lesson: 36, label: "درس ۳۶ — تغییرات" },
  { lesson: 37, label: "درس ۳۷ — گفت‌وگوی بهتر" },
  { lesson: 38, label: "درس ۳۸ — شروع و پایان" },
  { lesson: 39, label: "درس ۳۹ — موفقیت و شکست" },
  { lesson: 40, label: "درس ۴۰ — علت و معلول" },
  { lesson: 41, label: "درس ۴۱ — خاطرات" },
  { lesson: 42, label: "درس ۴۲ — موافقت و مخالفت" },
  { lesson: 43, label: "درس ۴۳ — باورها و تردیدها" },
  { lesson: 44, label: "درس ۴۴ — تصمیم‌گیری و انتخاب" },
  { lesson: 45, label: "درس ۴۵ — ادعا و انکار" },
  { lesson: 46, label: "درس ۴۶ — علاقه و بیزاری" },
  { lesson: 47, label: "درس ۴۷ — ستایش و نقد" },
  { lesson: 48, label: "درس ۴۸ — استعاره در زبان" },
  { lesson: 49, label: "درس ۴۹ — کلمات گیج‌کننده" },
  { lesson: 50, label: "درس ۵۰ — افعال روزمره" },
];

const LESSON_LABEL_MAP = new Map(VOCAB_LESSONS.map((l) => [l.lesson, l.label]));

const RAW_VOCAB: VocabWord[] = [
  ...VOCAB_LESSON_1, ...VOCAB_LESSON_2, ...VOCAB_LESSON_3, ...VOCAB_LESSON_4, ...VOCAB_LESSON_5,
  ...VOCAB_LESSON_6, ...VOCAB_LESSON_7, ...VOCAB_LESSON_8, ...VOCAB_LESSON_9, ...VOCAB_LESSON_10,
  ...VOCAB_LESSON_11, ...VOCAB_LESSON_12, ...VOCAB_LESSON_13, ...VOCAB_LESSON_14, ...VOCAB_LESSON_15,
  ...VOCAB_LESSON_16, ...VOCAB_LESSON_17, ...VOCAB_LESSON_18, ...VOCAB_LESSON_19, ...VOCAB_LESSON_20,
  ...VOCAB_LESSON_21, ...VOCAB_LESSON_22, ...VOCAB_LESSON_23, ...VOCAB_LESSON_24, ...VOCAB_LESSON_25,
  ...VOCAB_LESSON_26, ...VOCAB_LESSON_27, ...VOCAB_LESSON_28, ...VOCAB_LESSON_29, ...VOCAB_LESSON_30,
  ...VOCAB_LESSON_31, ...VOCAB_LESSON_32, ...VOCAB_LESSON_33, ...VOCAB_LESSON_34, ...VOCAB_LESSON_35,
  ...VOCAB_LESSON_36, ...VOCAB_LESSON_37, ...VOCAB_LESSON_38, ...VOCAB_LESSON_39, ...VOCAB_LESSON_40,
  ...VOCAB_LESSON_41, ...VOCAB_LESSON_42, ...VOCAB_LESSON_43, ...VOCAB_LESSON_44, ...VOCAB_LESSON_45,
  ...VOCAB_LESSON_46, ...VOCAB_LESSON_47, ...VOCAB_LESSON_48, ...VOCAB_LESSON_49, ...VOCAB_LESSON_50,
];

export const ALL_VOCAB: VocabEntry[] = RAW_VOCAB.map((item) => ({
  ...item,
  lessonLabel: LESSON_LABEL_MAP.get(item.lesson) ?? `درس ${item.lesson}`,
}));

export const VOCAB_COUNT_BY_LESSON: Record<number, number> = ALL_VOCAB.reduce<Record<number, number>>(
  (acc, item) => {
    acc[item.lesson] = (acc[item.lesson] ?? 0) + 1;
    return acc;
  },
  {},
);

export function vocabOfLesson(lesson: number): VocabEntry[] {
  return ALL_VOCAB.filter((v) => v.lesson === lesson);
}
