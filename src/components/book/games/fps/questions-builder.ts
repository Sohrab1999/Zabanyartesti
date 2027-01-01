"use client";

/**
 * توابع خالص تبدیل داده‌های کتاب و شکستن بخش‌های واژه برای بانک سؤالات
 */

import type { BookData } from "@/data/books/types";
import { FpsLesson as Lesson } from "./types";

export interface LexicalRelation {
  word: string;
  fa: string;
  target: string;
  relKind: "synonym" | "antonym";
  lesson: number;
}

export const VISION1_RELATIONS: LexicalRelation[] = [
  { word: "save", fa: "نجات دادن / حفظ کردن", target: "protect", relKind: "synonym", lesson: 1 },
  { word: "endangered", fa: "در خطر انقراض", target: "safe", relKind: "antonym", lesson: 1 },
  { word: "destroy", fa: "نابود کردن", target: "build", relKind: "antonym", lesson: 1 },
  { word: "alive", fa: "زنده", target: "dead", relKind: "antonym", lesson: 1 },
  { word: "wild", fa: "وحشی", target: "domestic", relKind: "antonym", lesson: 1 },
  { word: "forest", fa: "جنگل", target: "jungle", relKind: "synonym", lesson: 1 },
  { word: "increase", fa: "افزایش یافتن", target: "decrease", relKind: "antonym", lesson: 1 },
  { word: "natural", fa: "طبیعی", target: "artificial", relKind: "antonym", lesson: 1 },
  { word: "huge", fa: "عظیم / بسیار بزرگ", target: "tiny", relKind: "antonym", lesson: 2 },
  { word: "planet", fa: "سیاره / جهان", target: "world", relKind: "synonym", lesson: 2 },
  { word: "ancient", fa: "باستانی / قدیمی", target: "modern", relKind: "antonym", lesson: 2 },
  { word: "powerful", fa: "قدرتمند", target: "weak", relKind: "antonym", lesson: 2 },
  { word: "bright", fa: "درخشان / روشن", target: "dark", relKind: "antonym", lesson: 2 },
  { word: "healthy", fa: "سالم", target: "sick", relKind: "antonym", lesson: 2 },
  { word: "famous", fa: "مشهور / معروف", target: "well-known", relKind: "synonym", lesson: 3 },
  { word: "scientist", fa: "دانشمند / پژوهشگر", target: "researcher", relKind: "synonym", lesson: 3 },
  { word: "difficult", fa: "دشوار / سخت", target: "hard", relKind: "synonym", lesson: 3 },
  { word: "future", fa: "آینده", target: "past", relKind: "antonym", lesson: 3 },
  { word: "succeed", fa: "موفق شدن", target: "fail", relKind: "antonym", lesson: 3 },
  { word: "fast", fa: "سریع", target: "rapid", relKind: "synonym", lesson: 4 },
  { word: "modern", fa: "مدرن / امروزی", target: "traditional", relKind: "antonym", lesson: 4 },
  { word: "safe", fa: "ایمن", target: "dangerous", relKind: "antonym", lesson: 4 },
  { word: "smart", fa: "هوشمند / باهوش", target: "clever", relKind: "synonym", lesson: 4 },
  { word: "clean", fa: "تمیز / پاک", target: "polluted", relKind: "antonym", lesson: 4 },
];

const bookLessonsCache = new WeakMap<BookData, Lesson[]>();

/** تبدیل دادهٔ استاندارد جزوهٔ فعال (BookData) به آرایهٔ درس‌های ساختاریافتهٔ شوتر با کش WeakMap و یک پیمایش O(N) */
export function bookDataToLessons(data: BookData): Lesson[] {
  const cached = bookLessonsCache.get(data);
  if (cached) return cached;

  const chapterMap = new Map(data.chapters.map((c) => [c.id, c]));
  const lessonNums = data.chapters.length > 0 ? data.chapters.map((c) => c.id) : [1, 2, 3, 4];

  const quizzesByLesson = new Map<number, Lesson["quizzes"]>();
  const globalQuizzes: Lesson["quizzes"] = [];
  for (const q of data.quiz.seed) {
    const mapped = {
      question: q.text,
      options: q.options,
      answer: q.answer,
      explanation: q.explanation,
    };
    if (q.lesson === 0) {
      globalQuizzes.push(mapped);
    } else {
      const bucket = quizzesByLesson.get(q.lesson);
      if (bucket) bucket.push(mapped);
      else quizzesByLesson.set(q.lesson, [mapped]);
    }
  }

  const convsByLesson = new Map<number, Lesson["conversations"]>();
  for (const c of data.conversations) {
    const bucket = convsByLesson.get(c.lesson);
    const mapped = { lines: c.lines };
    if (bucket) bucket.push(mapped);
    else convsByLesson.set(c.lesson, [mapped]);
  }

  const result = lessonNums.map((num) => {
    const ch = chapterMap.get(num);
    const vocabList = data.vocab.ofLesson(num).map((v) => ({
      word: v.word,
      fa: v.meaning,
      pos: v.pos ?? "n.",
      exampleEn: v.word,
    }));
    const lessonQuizzes = quizzesByLesson.get(num) ?? [];
    return {
      number: num,
      title: ch?.title ?? `Lesson ${num}`,
      titleFa: ch?.titleFa ?? `درس ${num}`,
      vocabulary: vocabList,
      quizzes: globalQuizzes.length > 0 ? [...lessonQuizzes, ...globalQuizzes] : lessonQuizzes,
      conversations: convsByLesson.get(num) ?? [],
    };
  });

  bookLessonsCache.set(data, result);
  return result;
}

export {
  buildIndexedShuffledOptions,
  pickRandomDistractors,
  sampleUniqueIndices,
  shuffleInPlace,
  shuffleWithRng,
  splitWordIntoChunks,
} from "./questions-sampling";
