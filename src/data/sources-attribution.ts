/**
 * دادهٔ رسمی بخش «منابع» وب‌اپ (فاز ۵-۱ — انطباق ۱۰۰٪ با تصمیم مالک O4).
 *
 * طبق تصمیم قطعی مالک (O4 — Attribution Level):
 * اطلاعات منبع تصاویر و داده‌های واژگانی Word Atlas صرفاً در بخش «منابع» وب‌اپ
 * نمایش داده می‌شود و هیچ برچسب یا نشانی در رابط اصلی برنامه یا کنار تصاویر درج نمی‌گردد.
 */

export interface OpenSourceAttribution {
  id: string;
  titleFa: string;
  contributors: string;
  licenseName: string;
  sourceUrl: string;
  licenseUrl: string;
  modificationDisclosureFa: string;
  modificationDisclosureEn: string;
}

export interface TextbookSourceCredit {
  id: string;
  gradesFa: string;
  authorsFa: string;
  descriptionFa: string;
}

export const WORD_ATLAS_ATTRIBUTION: OpenSourceAttribution = {
  id: "word-atlas",
  titleFa: "تصاویر آموزشی واژگان و داده‌های مکمل واژه‌شناسی",
  contributors: "Word Atlas contributors",
  licenseName: "CC BY 4.0",
  sourceUrl: "https://github.com/designfuchen/word-atlas",
  licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
  modificationDisclosureFa:
    "تغییرات اعمال‌شده (Modifications): گزینش و تطبیق زیرمجموعهٔ واژگان آموزشی منطبق با کتاب‌های درسی، پالایش و حذف برچسب‌های غیرانگلیسی/چینی، و نمایش تصاویر در ابعاد بندانگشتی (256px) و استاندارد (512px) با فرمت بهینه‌سازی‌شدهٔ WebP (Resize & Format Conversion).",
  modificationDisclosureEn:
    "Adapted from Word Atlas by Word Atlas contributors under CC BY 4.0: subset filtered for curriculum alignment, non-English glosses removed, and illustrations served as resized 256px/512px WebP assets.",
};

export const TEXTBOOK_SOURCE_CREDITS: readonly TextbookSourceCredit[] = [
  {
    id: "vision-series",
    gradesFa: "پایه‌های دهم، یازدهم و دوازدهم (Vision 1, 2, 3)",
    authorsFa: "جمال احمدی و همکاران",
    descriptionFa: "جزوه‌های جامع واژگان، درسنامهٔ گرامر، متن‌های خواندنی، مکالمه و بانک تست.",
  },
  {
    id: "prospect-series",
    gradesFa: "پایه‌های هفتم، هشتم و نهم (Prospect 1, 2, 3)",
    authorsFa: "دکتر حسن لطفی",
    descriptionFa: "جزوه‌های آموزشی واژگان، مکالمه، گرامر و نمونه سؤالات امتحانی.",
  },
  {
    id: "supplementary-series",
    gradesFa: "کتاب‌های مکمل (۱۰۰۰ کالوکیشن کاربردی و داستان‌های L. A. Hill)",
    authorsFa: "Shayna Oliveira (Espresso English) • L. A. Hill (Oxford)",
    descriptionFa: "هم‌آیندهای کاربردی مکالمه و داستان‌های درک مطلب سطح‌بندی‌شده (Steps to Understanding).",
  },
];
