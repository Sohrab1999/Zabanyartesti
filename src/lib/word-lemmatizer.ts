/**
 * موتور خالص ریشه‌یابی، افعال بی‌قاعده، اختصارات مکالمه و پسوندهای صرفی (`word-lemmatizer.ts`) — فاز ۳-۱.
 */

import type { IrregularVerb } from "@/data/types";

export interface ContractionEntry {
  base: string;
  meaning: string;
  pos: string;
  grammarNote: string;
}

export interface IrregularInflection {
  base: string;
  past: string;
  participle: string;
  meaning: string;
  formKind: "base" | "past" | "participle" | "past-participle";
  grammarNote?: string;
}

export interface MorphCandidate {
  stem: string;
  grammarNote?: string;
}

/** دیکشنری اختصارات مکالمات و عناوین پرکاربرد در کتاب‌های پایه ۷ تا ۱۲ */
export const CONTRACTIONS_AND_TITLES: Record<string, ContractionEntry> = {
  mr: { base: "Mr.", meaning: "آقا (پیش از نام خانوادگی مردان)", pos: "n.", grammarNote: "عنوان محترمانه (Mister)" },
  mrs: { base: "Mrs.", meaning: "خانم (متأهل)", pos: "n.", grammarNote: "عنوان محترمانه" },
  ms: { base: "Ms.", meaning: "خانم (مجرد یا متأهل)", pos: "n.", grammarNote: "عنوان محترمانه" },
  dr: { base: "Dr.", meaning: "دکتر", pos: "n.", grammarNote: "مخفف Doctor" },
  "i'm": { base: "I am", meaning: "من هستم", pos: "phr.", grammarNote: "مخفف I am" },
  "you're": { base: "you are", meaning: "تو هستی / شما هستید", pos: "phr.", grammarNote: "مخفف you are" },
  "we're": { base: "we are", meaning: "ما هستیم", pos: "phr.", grammarNote: "مخفف we are" },
  "they're": { base: "they are", meaning: "آن‌ها هستند", pos: "phr.", grammarNote: "مخفف they are" },
  "he's": { base: "he is / has", meaning: "او هست / او دارد", pos: "phr.", grammarNote: "مخفف he is یا he has" },
  "she's": { base: "she is / has", meaning: "او هست / او دارد", pos: "phr.", grammarNote: "مخفف she is یا she has" },
  "it's": { base: "it is / has", meaning: "آن هست / آن دارد", pos: "phr.", grammarNote: "مخفف it is یا it has" },
  "that's": { base: "that is", meaning: "آن هست / یعنی", pos: "phr.", grammarNote: "مخفف that is" },
  "what's": { base: "what is", meaning: "چه چیزی است؟", pos: "phr.", grammarNote: "مخفف what is" },
  "where's": { base: "where is", meaning: "کجاست؟", pos: "phr.", grammarNote: "مخفف where is" },
  "who's": { base: "who is", meaning: "چه کسی است؟", pos: "phr.", grammarNote: "مخفف who is" },
  "there's": { base: "there is", meaning: "وجود دارد", pos: "phr.", grammarNote: "مخفف there is" },
  "here's": { base: "here is", meaning: "بفرمایید / اینجاست", pos: "phr.", grammarNote: "مخفف here is" },
  "let's": { base: "let us", meaning: "بیایید… / بیا…", pos: "phr.", grammarNote: "مخفف let us (پیشنهاد)" },
  "i'd": { base: "I would / had", meaning: "من مایل بودم / من داشتم", pos: "phr.", grammarNote: "مخفف I would (در I'd like = مایلم) یا I had" },
  "you'd": { base: "you would / had", meaning: "تو می‌خواستی / تو داشتی", pos: "phr.", grammarNote: "مخفف you would یا you had" },
  "he'd": { base: "he would / had", meaning: "او می‌خواست / او داشت", pos: "phr.", grammarNote: "مخفف he would یا he had" },
  "she'd": { base: "she would / had", meaning: "او می‌خواست / او داشت", pos: "phr.", grammarNote: "مخفف she would یا she had" },
  "we'd": { base: "we would / had", meaning: "ما می‌خواستیم / ما داشتیم", pos: "phr.", grammarNote: "مخفف we would یا we had" },
  "they'd": { base: "they would / had", meaning: "آن‌ها می‌خواستند / داشتند", pos: "phr.", grammarNote: "مخفف they would یا they had" },
  "i'll": { base: "I will", meaning: "من خواهم…", pos: "phr.", grammarNote: "مخفف I will (زمان آینده)" },
  "you'll": { base: "you will", meaning: "تو خواهی… / شما خواهید…", pos: "phr.", grammarNote: "مخفف you will" },
  "he'll": { base: "he will", meaning: "او خواهد…", pos: "phr.", grammarNote: "مخفف he will" },
  "she'll": { base: "she will", meaning: "او خواهد…", pos: "phr.", grammarNote: "مخفف she will" },
  "we'll": { base: "we will", meaning: "ما خواهیم…", pos: "phr.", grammarNote: "مخفف we will" },
  "they'll": { base: "they will", meaning: "آن‌ها خواهند…", pos: "phr.", grammarNote: "مخفف they will" },
  "i've": { base: "I have", meaning: "من …ه‌ام (ماضی نقلی)", pos: "phr.", grammarNote: "مخفف I have" },
  "you've": { base: "you have", meaning: "تو …ه‌ای / شما …ه‌اید", pos: "phr.", grammarNote: "مخفف you have" },
  "we've": { base: "we have", meaning: "ما …ه‌ایم", pos: "phr.", grammarNote: "مخفف we have" },
  "they've": { base: "they have", meaning: "آن‌ها …ه‌اند", pos: "phr.", grammarNote: "مخفف they have" },
  "won't": { base: "will not", meaning: "نخواهد… (آینده منفی)", pos: "v.", grammarNote: "مخفف will not" },
  "can't": { base: "cannot", meaning: "نمی‌تواند / نمی‌توانم", pos: "v.", grammarNote: "مخفف can not" },
  cannot: { base: "can", meaning: "نتوانستن / غیرممکن بودن", pos: "v.", grammarNote: "شکل منفی can" },
  "don't": { base: "do not", meaning: "نمی‌کند / نکن", pos: "v.", grammarNote: "مخفف do not" },
  "doesn't": { base: "does not", meaning: "نمی‌کند (سوم‌شخص مفرد)", pos: "v.", grammarNote: "مخفف does not" },
  "didn't": { base: "did not", meaning: "نکرد / انجام نداد (گذشته منفی)", pos: "v.", grammarNote: "مخفف did not" },
  "isn't": { base: "is not", meaning: "نیست", pos: "v.", grammarNote: "مخفف is not" },
  "aren't": { base: "are not", meaning: "نیستند / نیستی", pos: "v.", grammarNote: "مخفف are not" },
  "wasn't": { base: "was not", meaning: "نبود", pos: "v.", grammarNote: "مخفف was not" },
  "weren't": { base: "were not", meaning: "نبودند / نبودی", pos: "v.", grammarNote: "مخفف were not" },
  "hasn't": { base: "has not", meaning: "نداشته است / نکرده است", pos: "v.", grammarNote: "مخفف has not" },
  "haven't": { base: "have not", meaning: "نداشته‌اند / نکرده‌ام", pos: "v.", grammarNote: "مخفف have not" },
  "hadn't": { base: "had not", meaning: "نکرده بود (ماضی بعید منفی)", pos: "v.", grammarNote: "مخفف had not" },
  "wouldn't": { base: "would not", meaning: "نمی‌خواست / نمی‌کرد", pos: "v.", grammarNote: "مخفف would not" },
  "couldn't": { base: "could not", meaning: "نمی‌توانست / نتوانست", pos: "v.", grammarNote: "مخفف could not" },
  "shouldn't": { base: "should not", meaning: "نباید…", pos: "v.", grammarNote: "مخفف should not" },
  "mustn't": { base: "must not", meaning: "ممنوع است / نباید…", pos: "v.", grammarNote: "مخفف must not" },
};

/** بانک پایهٔ افعال بی‌قاعدهٔ پرتکرار (فرمت فشرده: base|past|participle|meaning) */
const CORE_VERBS_RAW = [
  "be|was/were|been|بودن", "go|went|gone|رفتن", "see|saw|seen|دیدن", "write|wrote|written|نوشتن",
  "buy|bought|bought|خریدن", "teach|taught|taught|درس دادن، آموختن", "speak|spoke|spoken|صحبت کردن",
  "take|took|taken|گرفتن، بردن", "make|made|made|ساختن، درست کردن", "know|knew|known|دانستن، شناختن",
  "think|thought|thought|فکر کردن", "bring|brought|brought|آوردن", "catch|caught|caught|گرفتن (توپ/بیماری)",
  "feel|felt|felt|احساس کردن", "leave|left|left|ترک کردن، جا گذاشتن", "keep|kept|kept|نگه داشتن، ادامه دادن",
  "meet|met|met|ملاقات کردن", "pay|paid|paid|پرداخت کردن", "say|said|said|گفتن", "sell|sold|sold|فروختن",
  "send|sent|sent|فرستادن", "spend|spent|spent|گذراندن (وقت)، خرج کردن", "stand|stood|stood|ایستادن",
  "tell|told|told|گفتن (به کسی)", "understand|understood|understood|فهمیدن، درک کردن", "wear|wore|worn|پوشیدن",
  "win|won|won|بردن، پیروز شدن", "lose|lost|lost|گم کردن، باختن", "find|found|found|پیدا کردن",
  "build|built|built|ساختن (بنا)", "eat|ate|eaten|خوردن", "drink|drank|drunk|نوشیدن", "give|gave|given|دادن",
  "come|came|come|آمدن", "become|became|become|شدن", "begin|began|begun|شروع کردن", "break|broke|broken|شکستن",
  "choose|chose|chosen|انتخاب کردن", "do|did|done|انجام دادن", "draw|drew|drawn|کشیدن (نقاشی)",
  "drive|drove|driven|رانندگی کردن", "fall|fell|fallen|افتادن", "fly|flew|flown|پرواز کردن",
  "forget|forgot|forgotten|فراموش کردن", "get|got|gotten|گرفتن، رسیدن، شدن", "grow|grew|grown|رشد کردن، پرورش دادن",
  "have|had|had|داشتن، خوردن", "hear|heard|heard|شنیدن", "hold|held|held|نگه داشتن، برگزار کردن",
  "learn|learned/learnt|learned/learnt|یاد گرفتن", "put|put|put|قرار دادن، گذاشتن", "read|read|read|خواندن",
  "run|ran|run|دویدن، اداره کردن", "sit|sat|sat|نشستن", "sleep|slept|slept|خوابیدن",
  "swim|swam|swum|شنا کردن", "wake|woke|woken|بیدار شدن",
];

const CORE_IRREGULAR_VERBS: IrregularVerb[] = CORE_VERBS_RAW.map((row) => {
  const [base, past, participle, meaning] = row.split("|");
  return { base, past, participle, meaning };
});

function splitForms(raw: string): string[] {
  return raw.toLowerCase().split(/[\/,]/).map((s) => s.replace(/[^a-z']/g, "").trim()).filter(Boolean);
}

export function buildIrregularVerbMap(bookVerbs: IrregularVerb[] = []): Map<string, IrregularInflection> {
  const map = new Map<string, IrregularInflection>();
  for (const v of [...bookVerbs, ...CORE_IRREGULAR_VERBS]) {
    const base = splitForms(v.base)[0];
    if (!base) continue;
    const pastForms = splitForms(v.past);
    const partForms = splitForms(v.participle);
    if (!map.has(base)) map.set(base, { base, past: v.past, participle: v.participle, meaning: v.meaning, formKind: "base" });
    for (const p of pastForms) {
      if (p === base || map.has(p)) continue;
      const alsoPart = partForms.includes(p);
      map.set(p, {
        base, past: v.past, participle: v.participle, meaning: v.meaning,
        formKind: alsoPart ? "past-participle" : "past",
        grammarNote: alsoPart ? `گذشته و اسم مفعول فعل ${base}` : `شکل گذشتهٔ فعل ${base}`,
      });
    }
    for (const pp of partForms) {
      if (pp === base || map.has(pp)) continue;
      map.set(pp, {
        base, past: v.past, participle: v.participle, meaning: v.meaning,
        formKind: "participle", grammarNote: `اسم مفعول (p.p.) فعل ${base}`,
      });
    }
  }
  return map;
}

/** تولید ریشه‌های احتمالی برای پسوندهای جمع، گذشته، صفت‌های تفضیلی/عالی (`-er/-est`) و قیدهای `-ly/-ily` */
export function generateMorphCandidates(norm: string): MorphCandidate[] {
  const list: MorphCandidate[] = [];
  const push = (stem: string, grammarNote?: string) => {
    if (stem.length >= 2 && stem !== norm && !list.some((x) => x.stem === stem)) list.push({ stem, grammarNote });
  };

  if (norm.endsWith("'s")) push(norm.slice(0, -2), "حالت ملکی ('s)");
  if (norm.endsWith("ies") && norm.length > 4) push(norm.slice(0, -3) + "y", `جمع / سوم‌شخص مفرد ${norm.slice(0, -3) + "y"}`);
  if (norm.endsWith("ves") && norm.length > 4) {
    push(norm.slice(0, -3) + "f", `شکل جمع ${norm.slice(0, -3) + "f"}`);
    push(norm.slice(0, -3) + "fe", `شکل جمع ${norm.slice(0, -3) + "fe"}`);
  }
  if (norm.endsWith("es") && norm.length > 3) push(norm.slice(0, -2));
  if (norm.endsWith("s") && !norm.endsWith("ss") && norm.length > 2) push(norm.slice(0, -1));

  if (norm.endsWith("ied") && norm.length > 4) push(norm.slice(0, -3) + "y", `گذشتهٔ فعل ${norm.slice(0, -3) + "y"}`);
  if (norm.endsWith("ed") && norm.length > 3) {
    const stem = norm.slice(0, -2);
    push(stem, `گذشتهٔ فعل ${stem}`);
    push(norm.slice(0, -1), `گذشتهٔ فعل ${norm.slice(0, -1)}`);
    if (stem.length >= 3 && stem.at(-1) === stem.at(-2)) push(stem.slice(0, -1), `گذشتهٔ فعل ${stem.slice(0, -1)}`);
  }

  if (norm.endsWith("ing") && norm.length > 4) {
    const stem = norm.slice(0, -3);
    push(stem, `شکل استمراری (-ing) از ${stem}`);
    push(stem + "e", `شکل استمراری (-ing) از ${stem + "e"}`);
    if (stem.length >= 3 && stem.at(-1) === stem.at(-2)) push(stem.slice(0, -1), `شکل استمراری از ${stem.slice(0, -1)}`);
  }

  if (norm.endsWith("ier") && norm.length > 4) push(norm.slice(0, -3) + "y", `صفت تفضیلی (-er) از ${norm.slice(0, -3) + "y"}`);
  if (norm.endsWith("iest") && norm.length > 5) push(norm.slice(0, -4) + "y", `صفت عالی (-est) از ${norm.slice(0, -4) + "y"}`);
  if (norm.endsWith("er") && norm.length > 3) {
    const stem = norm.slice(0, -2);
    push(stem, `صفت تفضیلی (-er) از ${stem}`);
    push(norm.slice(0, -1), `صفت تفضیلی از ${norm.slice(0, -1)}`);
    if (stem.length >= 3 && stem.at(-1) === stem.at(-2)) push(stem.slice(0, -1), `صفت تفضیلی (-er) از ${stem.slice(0, -1)}`);
  }
  if (norm.endsWith("est") && norm.length > 4) {
    const stem = norm.slice(0, -3);
    push(stem, `صفت عالی (-est) از ${stem}`);
    push(norm.slice(0, -2), `صفت عالی از ${norm.slice(0, -2)}`);
    if (stem.length >= 3 && stem.at(-1) === stem.at(-2)) push(stem.slice(0, -1), `صفت عالی (-est) از ${stem.slice(0, -1)}`);
  }

  if (norm.endsWith("ily") && norm.length > 4) push(norm.slice(0, -3) + "y", `قید (-ily) ساخته شده از صفت ${norm.slice(0, -3) + "y"}`);
  if (norm.endsWith("ly") && norm.length > 3) push(norm.slice(0, -2), `قید (-ly) ساخته شده از صفت ${norm.slice(0, -2)}`);

  return list;
}
