import { normalizeBookId } from "@/app/api/_lib/book";
import { loadBookData } from "@/data/books/registry";
import type { VocabEntry } from "@/data/types";

export interface BookHintInput {
  id?: string;
  title?: string;
  grade?: string;
}

export interface FallbackStoryPayload {
  story: string;
  question: string;
  options: string[];
  answer: number;
}

function findVocabEntry(pool: VocabEntry[], word: string): VocabEntry | undefined {
  const clean = word.trim().toLowerCase();
  return (
    pool.find((v) => v.word.toLowerCase() === clean) ??
    pool.find((v) => v.word.toLowerCase().includes(clean) || clean.includes(v.word.toLowerCase()))
  );
}

function detectStudentMistakeTip(text: string): string | null {
  if (/\b(he|she|it)\s+(go|have|do|make|take|want|like|need)\b/i.test(text)) {
    return "💡 نکتهٔ دوستانه: در زمان حال ساده بعد از he / she / it به فعل «s» یا «es» اضافه می‌شود (مثلاً goes یا has).";
  }
  if (/\b(can|will|must|should|could)\s+\w+(s|ed|ing)\b/i.test(text)) {
    return "💡 یادآوری کوتاه: بعد از افعال ناقص مثل can و will همیشه شکل سادهٔ فعل (بدون s یا ed یا ing) می‌آید.";
  }
  if (/\bdid(n't|\s+not)\s+(went|saw|came|ate|took|made)\b/i.test(text)) {
    return "💡 دقت کن: وقتی در جمله didn't می‌آید، فعل اصلی به شکل ساده برمی‌گردد (مثلاً didn't go).";
  }
  if (/(^|\s)i(\s|$|')/.test(text)) {
    return "💡 نکتهٔ نگارشی: ضمیر «I» (به‌معنای من) در انگلیسی همیشه با حرف بزرگ نوشته می‌شود.";
  }
  return null;
}

export async function buildTutorFallbackReply(input: {
  messages: Array<{ role: "user" | "assistant"; content: string }>;
  book?: BookHintInput;
}): Promise<string> {
  const bookData = await loadBookData(normalizeBookId(input.book?.id));
  const bookTitle = bookData?.info.title ?? input.book?.title ?? "کتاب زبان انگلیسی";
  const lastUser = [...input.messages].reverse().find((m) => m.role === "user")?.content.trim() ?? "";
  const lower = lastUser.toLowerCase();
  const pool = bookData?.vocab.all ?? [];
  const matchedWord =
    pool.find((v) => v.word.length >= 3 && lower.includes(v.word.toLowerCase())) ??
    pool[Math.abs(lastUser.length) % Math.max(1, pool.length)];
  const grammarLesson =
    bookData?.grammar.lessons.find((g) => lower.includes(g.title.toLowerCase()) || lastUser.includes(g.titleFa)) ??
    bookData?.grammar.lessons[0];

  const wordEn = matchedWord?.word ?? "practice";
  const wordFa = matchedWord?.meaning ?? "تمرین کردن";
  const dictEntry = bookData?.dictionary.find((d) => d.word.toLowerCase() === wordEn.toLowerCase());
  const sampleEn = dictEntry?.examples[0] || `We can use "${wordEn}" when we talk about daily life.`;
  const tip =
    detectStudentMistakeTip(lastUser) ??
    (grammarLesson
      ? `نکتهٔ درس: در مبحث «${grammarLesson.titleFa}» (${grammarLesson.title}) به ساختار فعل و قید زمان در جمله دقت کن.`
      : `واژهٔ کلیدی این بخش «${wordEn}» (${wordFa}) است؛ سعی کن آن را در یک جملهٔ کوتاه به کار ببری.`);

  return [
    `That is a great point! Let's practice with the expression "${wordEn}" from ${bookTitle}: ${sampleEn}`,
    `(ترجمه: نکتهٔ خیلی خوبی است! بیا با واژهٔ «${wordEn}» به معنی «${wordFa}» از کتاب «${bookTitle}» تمرین کنیم.)`,
    tip,
    `Can you make one short English sentence using "${wordEn}"?`,
  ].join("\n");
}

export async function buildTeacherFallbackReply(input: {
  topic: string;
  words: string[];
  level: "A2" | "B1";
  book?: BookHintInput;
}): Promise<string> {
  const bookData = await loadBookData(normalizeBookId(input.book?.id));
  const pool = bookData?.vocab.all ?? [];
  const grammarMatch = bookData?.grammar.lessons.find(
    (g) => g.titleFa.includes(input.topic) || input.topic.includes(g.titleFa),
  );

  const picked = input.words.slice(0, 3);
  while (picked.length < 3) picked.push(picked[picked.length - 1] ?? "learn");

  const examples = picked.map((w, idx) => {
    const meaning = findVocabEntry(pool, w)?.meaning ?? "واژهٔ انتخابی";
    const num = ["۱", "۲", "۳"][idx] ?? String(idx + 1);
    return input.level === "B1"
      ? `${num}) When we study carefully, we can use "${w}" accurately in our sentences. — (وقتی بادقت مطالعه می‌کنیم، می‌توانیم «${w}» [${meaning}] را به‌درستی در جملاتمان به کار ببریم.)`
      : `${num}) I always remember "${w}" in my English class. — (من همیشه «${w}» [${meaning}] را در کلاس انگلیسی به یاد دارم.)`;
  });

  const summary =
    grammarMatch?.summary ??
    `در مبحث «${input.topic}»، به جایگاه فاعل، فعل اصلی و هماهنگی زمان جمله دقت کن تا معنی عبارت کاملاً شفاف بماند.`;

  return [
    `نکتهٔ اصلی: ${summary}`,
    "مثال‌ها:",
    ...examples,
    `نکتهٔ طلایی: برای تسلط بر «${input.topic}»، هر واژهٔ جدید مثل «${input.words[0]}» را در یک جملهٔ کوتاه با فاعل مشخص تمرین کن.`,
  ].join("\n");
}

export async function buildStoryFallbackPayload(input: {
  words: string[];
  lesson: number;
  book?: BookHintInput;
}): Promise<FallbackStoryPayload> {
  const bookData = await loadBookData(normalizeBookId(input.book?.id));
  const pool = bookData?.vocab.all ?? [];
  const cleanWords = input.words.map((w) => w.trim()).filter(Boolean);
  const firstWord = cleanWords[0] ?? "journey";
  const firstMeaning = findVocabEntry(pool, firstWord)?.meaning ?? "سفر و تجربهٔ تازه";
  const midWords = cleanWords.slice(1, Math.ceil(cleanWords.length / 2));
  const tailWords = cleanWords.slice(Math.ceil(cleanWords.length / 2));

  const story = [
    `Last weekend, Sara and her classmates started a new school project about ${firstWord} in their English class.`,
    midWords.length > 0
      ? `During the morning session, they talked about ${midWords.join(", ")} and wrote clear notes in their notebooks.`
      : `During the morning session, they shared helpful ideas and wrote clear notes in their notebooks.`,
    tailWords.length > 0
      ? `In the afternoon, the teacher praised the group because they used ${tailWords.join(", ")} in a creative presentation.`
      : `In the afternoon, the teacher praised the group for their teamwork and creative presentation.`,
    `Everyone felt proud and happy at the end of the day because learning English together was fun and meaningful.`,
  ].join(" ");

  return {
    story,
    question: "What was Sara and her classmates' school project mainly about?",
    options: [
      `It was mainly about ${firstWord} (${firstMeaning}) in their English class.`,
      "It was about canceling the school trip because of heavy snow.",
      "It was about repairing broken bicycles in the sports yard.",
    ],
    answer: 0,
  };
}

export async function buildPersonaFallbackReply(input: {
  persona: "stranger" | "classmate" | "traveler";
  messages: Array<{ role: "user" | "assistant"; content: string }>;
  level: "A2" | "B1";
  book?: BookHintInput;
}): Promise<string> {
  const bookData = await loadBookData(normalizeBookId(input.book?.id));
  const pool = bookData?.vocab.all ?? [];
  const lastUser = [...input.messages].reverse().find((m) => m.role === "user")?.content.trim() ?? "";
  const featured = pool[Math.abs(lastUser.length) % Math.max(1, pool.length)]?.word ?? "wonderful";

  const replies: Record<"stranger" | "classmate" | "traveler", string> = {
    stranger:
      input.level === "B1"
        ? `That sounds really interesting because everyday conversations make waiting at the bus stop much more enjoyable! Speaking of "${featured}", what do you usually like to do in your free time?`
        : `That sounds really nice! I think "${featured}" is a great word for today. What do you like to do on weekends?`,
    classmate:
      input.level === "B1"
        ? `Awesome! If we review "${featured}" together before tomorrow's class, we will definitely get a great score. Which part of the lesson do you want to practice next?`
        : `That is great! Let's review "${featured}" for our English class too. Are you ready for tomorrow's quiz?`,
    traveler:
      input.level === "B1"
        ? `Thank you so much for the helpful tip! Since this is my first trip here, learning about "${featured}" makes my journey much easier. What local dish should I try tonight?`
        : `Thank you so much! Everything in your city is "${featured}" and friendly. Where should I visit next?`,
  };

  const tip = detectStudentMistakeTip(lastUser);
  return tip ? `${replies[input.persona]}\n${tip}` : replies[input.persona];
}

export async function buildExplainFallbackReply(input: {
  text: string;
  options: string[];
  answer: number;
  book?: BookHintInput;
}): Promise<string> {
  const bookData = await loadBookData(normalizeBookId(input.book?.id));
  const correctOption = input.options[input.answer] ?? "";
  const matchedSeed = bookData?.quiz.seed.find((q) => q.text === input.text);
  if (matchedSeed?.explanation?.trim()) return matchedSeed.explanation.trim();
  const vocabEntry = findVocabEntry(bookData?.vocab.all ?? [], correctOption);
  if (vocabEntry) {
    return `گزینهٔ درست «${correctOption}» به معنی «${vocabEntry.meaning}» است که از نظر معنایی و بافت جمله کامل‌ترین انتخاب محسوب می‌شود.`;
  }
  return `گزینهٔ درست «${correctOption}» است؛ با توجه به ساختار گرامری و هم‌نشینی کلمات در صورت سؤال، این گزینه جمله را به‌درستی کامل می‌کند.`;
}
