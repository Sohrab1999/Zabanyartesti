import { cleanHeadword } from "../word-clean";
import { normFa, normalizeFaDisplay } from "./local-aggregator-suggest";
import type { UniversalDictEntry } from "./types";

/** تکمیل معنی فارسی دقیق برای ۲۳ واژهٔ کلیدی بدون معنی فارسی در داده‌های ۱۱ کتاب */
export const MISSING_MEANING_FA_BACKFILL: Record<string, string> = {
  antibiotic: "آنتی‌بیوتیک، پادزیست",
  bacteria: "باکتری، باکتری‌ها",
  blank: "خالی، جای خالی، سفید",
  bore: "حوصلهٔ کسی را سر بردن، کسل کردن",
  chip: "خلال سیب‌زمینی، تراشه، لب‌پریدگی",
  die: "مردن، جان سپردن، از بین رفتن",
  exam: "امتحان، آزمون",
  "familiar with": "آشنا با",
  here: "اینجا، در این مکان",
  hunt: "شکار کردن، به دنبال چیزی گشتن",
  immigrant: "مهاجر",
  jump: "پریدن، جهش کردن؛ پرش",
  locate: "مکان‌یابی کردن، پیدا کردن محل، واقع شدن",
  paint: "رنگ کردن، نقاشی کشیدن؛ رنگ",
  passage: "متن، قطعهٔ نوشتاری، گذرگاه",
  proper: "مناسب، درست، شایسته",
  "put out": "خاموش کردن (آتش یا چراغ)",
  rudely: "با بی‌ادبی، گستاخانه",
  span: "بازهٔ زمانی، طول عمر، گستره",
  turbine: "توربین",
  vessel: "رگ (خونی)، ظرف، کشتی",
  virus: "ویروس",
  weekday: "روز کاری هفته (غیر تعطیل)",
};

/** اصلاح خطاهای OCR، نشت انگلیسی، ترجمهٔ نادرست و پرانتزهای شکسته در منابع کتاب‌ها */
export const CURATED_MEANING_FA_FIXES: Record<string, string> = {
  adverb: "قید (در دستور زبان)",
  anything: "هر چیزی، هیچ‌چیز (در جملهٔ منفی و سؤالی)",
  aunt: "خاله، عمه، زن‌عمو، زن‌دایی",
  brilliant: "درخشان، فوق‌العاده، نابغه",
  by: "توسط، به‌وسیلهٔ، کنارِ، تا (زمان)",
  catch: "گرفتن، دستگیر کردن، رسیدن به (قطار یا اتوبوس)",
  "check in": "پذیرش شدن (در فرودگاه یا هتل)",
  child: "بچه، کودک (جمع: children)",
  column: "ستون، ردیف عمودی",
  could: "توانستن (گذشته یا شکل مؤدبانهٔ can)",
  cruelty: "بی‌رحمی، ظلم، ستم",
  distant: "دور، دورافتاده",
  everything: "همه‌چیز، هر چیزی",
  fatty: "چرب، پرچرب",
  foot: "پا (جمع: feet)؛ واحد طول فوت (حدود ۳۰ سانتی‌متر)",
  funny: "بامزه، خنده‌دار؛ عجیب",
  "give up": "تسلیم شدن، رها کردن، کنار کشیدن",
  graph: "نمودار، گراف",
  half: "نصف، نیمه (جمع: halves)",
  historian: "تاریخ‌دان، مورخ، تاریخ‌نگار",
  hour: "ساعت (واحد زمان)",
  just: "فقط، تنها، همین الان",
  knife: "چاقو، کارد (جمع: knives)",
  korean: "کره‌ای (زبان و مردم کره)",
  leaf: "برگ (جمع: leaves)",
  longer: "طولانی‌تر، بلندتر، مدت بیشتر",
  "look for": "جست‌وجو کردن، گشتن به دنبال چیزی",
  "look up": "جست‌وجو کردن (معنی لغت یا اطلاعات در فرهنگ لغت)",
  lost: "گمشده؛ باخته، ازدست‌رفته (گذشتهٔ lose)",
  mercury: "سیاره عطارد؛ جیوه",
  mice: "موش‌ها (جمعِ mouse)",
  offline: "برون‌خط، آفلاین",
  past: "گذشته، سپری‌شده",
  pilgrim: "زائر، حاجی",
  plasma: "پلاسما، بخش مایع خون",
  prayer: "نماز، عبادت، دعا",
  race: "مسابقه (دو، دوچرخه‌سواری و شنا)؛ نژاد",
  rude: "بی‌ادب، گستاخ",
  sandals: "صندل، کفش بندی",
  skillful: "ماهر، چیره‌دست",
  sore: "دردناک، ملتهب، زخم",
  stamp: "تمبر، مهر؛ مهر زدن",
  "take out": "بیرون آوردن، بیرون کشیدن، خارج کردن",
  than: "از (برای مقایسه با صفت تفضیلی)",
  us: "ما را، به ما، برای ما",
};

const CORRUPTED_FA_RE =
  /آینه:|ریل اطلاعی|خلاق المعمار|خرد:\s*جرم|خون درجه|ساطور|منظقه|رازه‌ای|زن پدر|ماضی نقلی|به انگلیسی|postage|langue|شیت|سانتی‌متر\/۳۰:|جمع:\s*mouse|عبارت، دعا|قید \(صفت\)|عطارد \(زهره\)|\(\(|\)\)|کشف به دنبال|فهرست به بالا|درود بردن|کنار کشیدن زدن/;

function balanceParentheses(text: string): string {
  let out = text.replace(/\(\(/g, "(").replace(/\)\)/g, ")");
  const opens = (out.match(/\(/g) ?? []).length;
  const closes = (out.match(/\)/g) ?? []).length;
  if (closes > opens) {
    let extra = closes - opens;
    out = out.replace(/\)/g, (m) => (extra > 0 ? (extra--, "") : m));
  } else if (opens > closes) {
    let extra = opens - closes;
    out = out.replace(/\(/g, (m) => (extra > 0 ? (extra--, "") : m));
  }
  return out.replace(/\(\s*\)/g, "").replace(/\s+/g, " ").trim();
}

function deduplicateCommaParts(text: string): string {
  if (!text.includes("،") && !text.includes(" - ")) return text;
  const sep = text.includes("،") ? "،" : " - ";
  const rawParts = text.split(sep).map((p) => p.trim()).filter(Boolean);
  if (rawParts.length <= 1) return text;
  const seen = new Set<string>();
  const kept: string[] = [];
  for (const part of rawParts) {
    const key = normFa(part);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    kept.push(part);
  }
  return kept.join(sep === "،" ? "، " : "، ");
}

/** پالایش یک رشتهٔ معنی فارسی برای یک واژه (اصلاح خطاهای شناخته‌شده + تمیزکاری عمومی) */
export function sanitizeMeaningFa(headword: string, rawFa: string): string {
  const key = (cleanHeadword(headword) || headword).toLowerCase();
  const normalized = normalizeFaDisplay(rawFa || "");
  if (!normalized) return MISSING_MEANING_FA_BACKFILL[key] ?? "";

  const curated = CURATED_MEANING_FA_FIXES[key];
  if (curated) {
    const hasDup = deduplicateCommaParts(normalized) !== normalized;
    const unbalanced = (normalized.match(/\(/g) ?? []).length !== (normalized.match(/\)/g) ?? []).length;
    if (
      CORRUPTED_FA_RE.test(normalized) ||
      hasDup ||
      unbalanced ||
      /[a-zA-Z]{3,}/.test(normalized) ||
      normalized.includes("مزاحم") ||
      normalized.includes("دور دور") ||
      normalized.includes("توسط نزدیک") ||
      normalized.includes("تنها و همین") ||
      normalized.includes("صفت تری") ||
      normalized.includes("پر چرب") ||
      normalized.includes("آفلاین بودن") ||
      normalized.includes("نموداری")
    ) {
      return curated;
    }
  }

  let cleaned = normalized.replace(/آینه:/g, "جمع:");
  cleaned = balanceParentheses(cleaned);
  cleaned = deduplicateCommaParts(cleaned);
  return normalizeFaDisplay(cleaned);
}

/** اعمال کامل پاکسازی معانی فارسی و تکمیل معانی گمشده روی یک مدخل جامع */
export function applyEntryMeaningHygiene(entry: UniversalDictEntry): void {
  const key = (cleanHeadword(entry.headword) || entry.headword).toLowerCase();
  for (const sense of entry.senses) {
    if (sense.meaningFa) {
      sense.meaningFa = sanitizeMeaningFa(key, sense.meaningFa);
    }
  }
  if (entry.senses.length > 0 && !entry.senses[0]!.meaningFa?.trim()) {
    const fallback = MISSING_MEANING_FA_BACKFILL[key];
    if (fallback) entry.senses[0]!.meaningFa = fallback;
  }
  for (const occ of entry.bookOccurrences) {
    if (occ.meaningFa) occ.meaningFa = sanitizeMeaningFa(key, occ.meaningFa);
    else if (MISSING_MEANING_FA_BACKFILL[key]) occ.meaningFa = MISSING_MEANING_FA_BACKFILL[key];
  }
}
