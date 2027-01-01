// مونتاژ ۵۰ درس کتاب کالوکیشن‌ها از فایل‌های بازنویسی‌شده و روان (readings-part-1..10)
// شناسهٔ `collo-${lesson}` برای حفظ کامل پیشرفت مطالعه و نشانک‌های کاربران نگه داشته می‌شود.
import type { Reading } from "../types";
import { READINGS_PART_1 } from "./readings-part-1";
import { READINGS_PART_2 } from "./readings-part-2";
import { READINGS_PART_3 } from "./readings-part-3";
import { READINGS_PART_4 } from "./readings-part-4";
import { READINGS_PART_5 } from "./readings-part-5";
import { READINGS_PART_6 } from "./readings-part-6";
import { READINGS_PART_7 } from "./readings-part-7";
import { READINGS_PART_8 } from "./readings-part-8";
import { READINGS_PART_9 } from "./readings-part-9";
import { READINGS_PART_10 } from "./readings-part-10";

const RAW_READINGS: Reading[] = [
  ...READINGS_PART_1,
  ...READINGS_PART_2,
  ...READINGS_PART_3,
  ...READINGS_PART_4,
  ...READINGS_PART_5,
  ...READINGS_PART_6,
  ...READINGS_PART_7,
  ...READINGS_PART_8,
  ...READINGS_PART_9,
  ...READINGS_PART_10,
];

export const READING_LIST: Reading[] = RAW_READINGS.map((r) => ({
  ...r,
  id: `collo-${r.lesson}`,
}));
