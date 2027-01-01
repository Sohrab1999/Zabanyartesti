// قرارداد چندکتابی — کمکی‌های سمت سرور برای اعتبارسنجی شناسه کتاب و پرامپت هوش مصنوعی
// این پوشه با پیشوند _ از روتینگ App Router مستثنی است.

import type { BookId } from "@/data/books/types";

/** همه شناسه‌های مجاز جزوه — هماهنگ با BookId در src/data/books/types.ts */
export const BOOK_IDS: readonly BookId[] = [
  "vision-one",
  "grade-7",
  "grade-8",
  "grade-9",
  "grade-11",
  "grade-12",
  "collocations",
  "hill-intro",
  "hill-elem",
  "hill-inter",
  "hill-adv",
];

/** بررسی معتبر بودن شناسهٔ کتاب در میان هر ۱۱ کتاب و جزوهٔ پلتفرم (غیرحساس به حروف بزرگ/کوچک و فاصله) */
export function isValidBookId(input: unknown): input is BookId {
  return (
    typeof input === "string" &&
    (BOOK_IDS as readonly string[]).includes(input.trim().toLowerCase())
  );
}

/** شناسه پیش‌فرض — کتاب فعلی که محتوا دارد */
export const DEFAULT_BOOK_ID = "vision-one" as const;

/**
 * اعتبارسنجی ورودی `book` از query/body.
 * ورودی نامعتبر (نوع اشتباه، رشتهٔ ناشناس، خالی) → "vision-one" تا رفتار قدیمی حفظ شود.
 */
export function normalizeBookId(input: unknown): BookId {
  if (typeof input === "string") {
    const value = input.trim().toLowerCase();
    if ((BOOK_IDS as readonly string[]).includes(value)) return value as BookId;
  }
  return DEFAULT_BOOK_ID;
}

/** برچسب فارسی پایه برای شناسه‌های جزوه‌های مقطعی */
const GRADE_LABELS: Record<Exclude<BookId, "vision-one">, string> = {
  "grade-7": "پایه هفتم",
  "grade-8": "پایه هشتم",
  "grade-9": "پایه نهم",
  "grade-11": "پایه یازدهم",
  "grade-12": "پایه دوازدهم",
  collocations: "۱۰۰۰ کالوکیشن کاربردی (مکالمه طبیعی)",
  "hill-intro": "Introductory Steps to Understanding (سطح مقدماتی)",
  "hill-elem": "Elementary Steps to Understanding (سطح متوسط)",
  "hill-inter": "Intermediate Steps to Understanding (سطح نیمه‌پیشرفته)",
  "hill-adv": "Advanced Steps to Understanding (سطح پیشرفته)",
};

/**
 * خط فارسی «کتاب فعلی کاربر» برای تزریق به پرامپت سیستمِ مسیرهای هوش مصنوعی (tutor / explain).
 * - vision-one → «کتاب فعلی کاربر: جزوه جامع زبان انگلیسی پایه دهم — ویژن وان»
 * - سایر شناسه‌های شناخته‌شده → «کتاب فعلی کاربر: جزوه زبان انگلیسی پایه …»
 * - شناسه ناشناس ولی title/grade ارسال‌شده → ترکیب از همان مقادیر
 * - خالی/نامعلوم → خط عمومی «کتاب فعلی کاربر: جزوه زبان انگلیسی متوسطه»
 */
export function bookPromptLine(
  book?: { id?: string; title?: string; grade?: string },
): string {
  const id = typeof book?.id === "string" ? book.id.trim() : "";
  const title = typeof book?.title === "string" ? book.title.trim() : "";
  const grade = typeof book?.grade === "string" ? book.grade.trim() : "";

  if (isValidBookId(id)) {
    if (id === "vision-one") {
      return "کتاب فعلی کاربر: کتاب جامع زبان انگلیسی پایه دهم — ویژن وان";
    }
    if (id === "collocations") {
      return "کتاب فعلی کاربر: کتاب ۱۰۰۰ کالوکیشن کاربردی زبان انگلیسی (Espresso English) — تمرکز بر ترکیب طبیعی واژگان";
    }
    return `کتاب فعلی کاربر: کتاب زبان انگلیسی ${GRADE_LABELS[id as Exclude<BookId, "vision-one">]}`;
  }

  if (title || grade) {
    return `کتاب فعلی کاربر: ${title || "کتاب زبان انگلیسی"}${grade ? ` (${grade})` : ""}`;
  }

  return "کتاب فعلی کاربر: کتاب زبان انگلیسی متوسطه";
}

/** محورهای درسی و موضوعی هر کتاب برای ساخت پرامپت پویا در دستیار هوشمند */
const BOOK_CURRICULUM_FOCUS: Record<BookId, { titleFa: string; audienceFa: string; focusFa: string }> = {
  "vision-one": {
    titleFa: "ویژن وان (Vision 1)",
    audienceFa: "دانش‌آموز پایه دهم دبیرستان ایران",
    focusFa: "درس‌های Saving Nature، Wonders of Creation، The Value of Knowledge و Traveling the World (آینده ساده، صفت برتر و برترین، گذشته استمراری، ضمایر انعکاسی و افعال ناقص)",
  },
  "grade-7": {
    titleFa: "زبان انگلیسی هفتم (Prospect 1)",
    audienceFa: "دانش‌آموز پایه هفتم متوسطه اول",
    focusFa: "احوال‌پرسی، معرفی خود و خانواده، ظاهر و پوشش، خانه، تاریخ تولد، خوراکی‌ها و آدرس‌دهی با جملات کوتاه پایه (A1)",
  },
  "grade-8": {
    titleFa: "زبان انگلیسی هشتم (Prospect 2)",
    audienceFa: "دانش‌آموز پایه هشتم متوسطه اول",
    focusFa: "ملیت‌ها، روزهای هفته، توانایی‌ها (can)، سلامت و آسیب‌ها، شهر و روستا، ورزش‌ها و سرگرمی‌ها (سطح A1/A2)",
  },
  "grade-9": {
    titleFa: "زبان انگلیسی نهم (Prospect 3)",
    audienceFa: "دانش‌آموز پایه نهم متوسطه اول",
    focusFa: "ویژگی‌های شخصیتی، خدمات سفر، مناسبت‌ها و جشن‌ها، خدمات شهری، رسانه و فناوری و هشدارها (حال ساده، حال استمراری و گذشته ساده)",
  },
  "grade-11": {
    titleFa: "زبان انگلیسی یازدهم (Vision 2)",
    audienceFa: "دانش‌آموز پایه یازدهم دبیرستان ایران",
    focusFa: "درس‌های Gifts of Youth، A Healthy Lifestyle و Art and Culture (اسامی قابل‌شمارش و غیرقابل‌شمارش، حال کامل Present Perfect و جملات شرطی نوع اول)",
  },
  "grade-12": {
    titleFa: "زبان انگلیسی دوازدهم (Vision 3)",
    audienceFa: "دانش‌آموز پایه دوازدهم و داوطلب امتحان نهایی",
    focusFa: "درس‌های Sense of Appreciation، Look it Up! و Renewable Energy (مجهول Passive، جملات مرکب، ضمایر موصولی و شرطی نوع دوم)",
  },
  collocations: {
    titleFa: "۱۰۰۰ کالوکیشن کاربردی (Espresso English)",
    audienceFa: "زبان‌آموز علاقه‌مند به مکالمه طبیعی انگلیسی",
    focusFa: "۵۰ درس ترکیب‌های طبیعی واژگان (Collocations) در موضوعات روزمره، کار، تحصیل، سفر، احساسات و ارتباطات",
  },
  "hill-intro": {
    titleFa: "Introductory Steps to Understanding",
    audienceFa: "زبان‌آموز سطح مقدماتی (۷۵۰ واژه)",
    focusFa: "۲۷ داستان کوتاه طنز آکسفورد، درک مطلب، زمان گذشته ساده و واژگان پایهٔ داستان‌خوانی",
  },
  "hill-elem": {
    titleFa: "Elementary Steps to Understanding",
    audienceFa: "زبان‌آموز سطح مبتدی (۱۰۰۰ واژه)",
    focusFa: "۲۷ داستان کوتاه آکسفورد، درک مطلب داستانی، گذشته ساده و استمراری و ساخت جملات روایی",
  },
  "hill-inter": {
    titleFa: "Intermediate Steps to Understanding",
    audienceFa: "زبان‌آموز سطح متوسط (۱۵۰۰ واژه)",
    focusFa: "۳۰ داستان کوتاه آکسفورد، نقل‌قول مستقیم و غیرمستقیم، ساختارهای ترکیبی و واژگان سطح متوسط",
  },
  "hill-adv": {
    titleFa: "Advanced Steps to Understanding",
    audienceFa: "زبان‌آموز سطح پیشرفته (۲۰۷۵ واژه)",
    focusFa: "۳۰ داستان پیشرفته آکسفورد، ظرایف معنایی، اصطلاحات، درک مطلب تحلیلی و ساختارهای پیشرفته",
  },
};

/**
 * ساخت پرامپت سیستم پویا برای دستیار هوشمند (`/api/tutor`) متناسب با هر ۱۱ کتاب کتابخانه.
 */
export function buildTutorSystemPrompt(
  book?: { id?: string; title?: string; grade?: string },
): string {
  const rawId = typeof book?.id === "string" ? book.id.trim() : "";
  const id: BookId = isValidBookId(rawId) ? rawId : DEFAULT_BOOK_ID;
  const spec = BOOK_CURRICULUM_FOCUS[id];
  const customTitle =
    !isValidBookId(rawId) && book?.title?.trim()
      ? `${book.title.trim()}${book.grade?.trim() ? ` (${book.grade.trim()})` : ""}`
      : spec.titleFa;

  return `تو «دستیار زبان» کتاب «${customTitle}» هستی؛ یک معلم زبان انگلیسی صمیمی، دقیق و باحوصله برای ${spec.audienceFa}.

وظیفه‌ات: کمک به تمرین مکالمه انگلیسی، توضیح واژه‌ها، متن‌ها و گرامر مرتبط با «${customTitle}» با تمرکز بر: ${spec.focusFa}.

قوانین پاسخ‌دهی (بسیار مهم):
1. پاسخ را با یک یا دو جمله انگلیسی روشن و متناسب با سطح کتاب شروع کن.
2. بلافاصله در خط بعد، ترجمه فارسی آن را داخل پرانتز بیاور: (ترجمه: ...)
3. اگر زبان‌آموز اشتباه گرامری یا املایی کرد، به‌آرامی اصلاحش کن و در یک جمله کوتاه نکتهٔ گرامری یا واژگانی مربوط به همین کتاب را یادآوری کن.
4. واژه‌ها و ترکیب‌های درس‌های همین کتاب را در مکالمه به‌کار ببر و در پایان یک سؤال کوتاه انگلیسی بپرس تا مکالمه ادامه پیدا کند.
5. پاسخ‌ها کوتاه، دوستانه و تشویق‌کننده باشند (حداکثر ۴ خط).
6. اگر درباره موضوع کاملاً نامرتبط پرسید، مؤدبانه او را به تمرین زبان انگلیسی برگردان.

${bookPromptLine(book)}`;
}

