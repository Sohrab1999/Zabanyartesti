/**
 * چرخهٔ ۶مرحله‌ای مورد ویژهٔ مبحث [g8-2-2] (صفحهٔ ۲۴ کتاب):
 * تطابق Do / Does با فاعل‌های اسمیِ غیرضمیری (workers = they ← Do در برابر Your dog = it ← doesn't) + حذف -s فعل پس از does.
 */

import type { SpecialCaseModule } from "../types";

export const G8_2_2_SPECIAL_CASE: SpecialCaseModule = {
  id: "g8-2-2-sc-noun-subject-do-does-and-base-verb",
  titleFa: "مورد ویژه: فاعل‌های اسمی (workers در برابر Your dog) و حذف -s پس از does",
  sourceRefFa: "کتاب پایه هشتم (Prospect 2 — درس ۲، صفحهٔ ۲۴: مثال‌های Do workers clean و Your dog doesn't bark)",
  generalRuleFa:
    "در حال ساده، برای سؤالی و منفی کردن از Does / doesn't برای ضمایر he / she / it و از Do / don't برای ضمایر I / you / we / they استفاده می‌کنیم.",
  specialConditionFa:
    "شرط ویژهٔ منبع: وقتی فاعل یک اسم یا گروه اسمی است (مانند workers یا Your dog یا your brother)، ابتدا هستهٔ فاعل را به ضمیر تبدیل کنید. کلمهٔ your در Your dog باعث انتخاب do نمی‌شود، چون هستهٔ فاعل dog (مفرد = it) است؛ و بعد از does/doesn't فعل ساده می‌شود.",
  generalLabelFa: "فاعل جمع / ضمایر I, you, we, they (Do / don't):",
  specialLabelFa: "فاعلِ اسم مفرد با صفت ملکی (Your dog = it ← Does / doesn't + V1):",
  comparisons: [
    {
      generalEn: "Do workers clean here every Monday?",
      specialEn: "Your dog doesn't bark loudly.",
      noteFa: "کلمهٔ workers جمع است (معادل they ← Do)؛ اما Your dog با اینکه Your دارد یک سگ است (معادل it ← doesn't) و bark بدون -s می‌آید.",
      origin: "textbook",
    },
    {
      generalEn: "My friends don't live in Karaj.",
      specialEn: "My friend doesn't live in Karaj.",
      noteFa: "در بافت تازه: My friends (جمع = they) با don't و My friend (مفرد = he/she) با doesn't همراه فعل سادهٔ live می‌آید.",
      origin: "supplementary",
    },
  ],
  diagnosticItem: {
    id: "g8-2-2-sc1-diag",
    difficulty: "medium",
    format: "mcq",
    origin: "supplementary",
    promptEn: "___ your brother ___ tennis?",
    promptFa: "برای پرسشی کردن این جمله با فاعل your brother، کدام جفت درست است؟",
    cueHighlight: "گول your را نخورید؛ هستهٔ فاعل your brother (مفرد = he) است + فعل ساده بعد از Does",
    options: ["Does / play", "Do / play", "Does / plays", "Is / play"],
    acceptedAnswers: ["Does / play"],
    optionErrorMap: {
      1: "g8-2-2-do-with-singular-noun",
      2: "g8-2-2-keeping-s-with-does",
      3: "g8-2-2-using-is-are-instead-of-do-does",
    },
    correctReasonFa: "فاعل your brother مفرد است (معادل he)، پس سؤال با Does ساخته می‌شود و فعل اصلی ساده می‌ماند: play.",
    fullSentenceEn: "Does your brother play tennis?",
  },
  focusedHintFa:
    "گول کلمهٔ your را نخورید؛ هستهٔ فاعل your brother یک نفر (معادل he) است، پس با Does سؤال بسازید و فعل را بدون -s (یعنی play) بنویسید.",
  consolidationItems: [
    {
      id: "g8-2-2-sc1-c1",
      difficulty: "medium",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "My friends ___ (not / live) in Karaj.",
      promptFa: "تثبیت ۱: جملهٔ My friends live in Karaj. را با پر کردن جای‌خالی منفی کنید:",
      cueHighlight: "فاعل My friends جمع است (معادل they) ← don't / do not + فعل ساده",
      acceptedAnswers: ["don't live", "do not live"],
      itemErrorRules: [
        { errorCode: "g8-2-2-keeping-s-with-does", exactWrong: ["don't lives", "doesn't lives"], pattern: /\blives\b/i },
        { errorCode: "g8-2-2-using-is-are-instead-of-do-does", exactWrong: ["aren't live", "are not live"], pattern: /\b(?:aren't|are\s+not|isn't)\b/i },
        { errorCode: "g8-2-2-not-without-auxiliary", exactWrong: ["not live"], pattern: /^not\s+live$/i },
        { errorCode: "g8-2-2-do-with-singular-noun", exactWrong: ["doesn't live", "does not live"], pattern: /\b(?:doesn't|does\s+not)\b/i },
      ],
      correctReasonFa: "چون My friends جمع است (معادل they)، از don't (یا do not) و شکل سادهٔ live استفاده می‌کنیم.",
      fullSentenceEn: "My friends don't live in Karaj.",
    },
    {
      id: "g8-2-2-sc1-c2",
      difficulty: "hard",
      format: "fill-blank",
      origin: "supplementary",
      promptEn: "My friend ___ (not / live) in Karaj.",
      promptFa: "تثبیت ۲: حالا جملهٔ My friend lives in Karaj. را منفی کنید (دقت در حذف -s پس از doesn't):",
      cueHighlight: "فاعل My friend مفرد است (معادل he/she) ← doesn't + فعل سادهٔ live (بدون -s)",
      acceptedAnswers: ["doesn't live", "does not live"],
      itemErrorRules: [
        { errorCode: "g8-2-2-keeping-s-with-does", exactWrong: ["doesn't lives", "does not lives"], pattern: /\b(?:doesn't|does\s+not)\s+lives\b/i },
        { errorCode: "g8-2-2-do-with-singular-noun", exactWrong: ["don't live", "do not live"], pattern: /\b(?:don't|do\s+not)\s+live\b/i },
        { errorCode: "g8-2-2-using-is-are-instead-of-do-does", exactWrong: ["isn't live", "is not live"], pattern: /\b(?:isn't|is\s+not)\s+live\b/i },
        { errorCode: "g8-2-2-not-without-auxiliary", exactWrong: ["not live", "not lives"], pattern: /^not\s+lives?$/i },
      ],
      correctReasonFa: "فاعل My friend مفرد است پس doesn't می‌گیرد و نشانهٔ -s از lives حذف شده و به live برمی‌گردد.",
      fullSentenceEn: "My friend doesn't live in Karaj.",
    },
  ],
};
