/**
 * تحلیل‌گر خالص، آفلاین و قطعی ترتیب صفات در رمز «جمرساک» (از چپ به راست در انگلیسی):
 * 0: معرف ← 1: کیفیت ← 2: اندازه ← 3: سن ← 4: رنگ ← 5: ملیت ← 6: جنس ← اسم
 */

export type JamersakCategory =
  | "determiner" | "quality" | "size" | "age" | "color" | "nationality" | "material";

export interface JamersakToken {
  raw: string;
  lower: string;
  category: JamersakCategory;
  rank: number;
  index: number;
}

export interface JamersakPhraseAnalysis {
  hasLeadingDeterminer: boolean;
  determinerWord?: string;
  adjectiveTokens: readonly JamersakToken[];
  distinctCategories: readonly JamersakCategory[];
  isOrderValid: boolean;
  hasTrailingNoun: boolean;
  mismatchFa?: string;
}

const CATEGORY_RANK: Readonly<Record<JamersakCategory, number>> = {
  determiner: 0, quality: 1, size: 2, age: 3, color: 4, nationality: 5, material: 6,
};

export const JAMERSAK_CATEGORY_LABEL_FA: Readonly<Record<JamersakCategory, string>> = {
  determiner: "معرف", quality: "کیفیت", size: "اندازه", age: "سن",
  color: "رنگ", nationality: "ملیت", material: "جنس",
};

const LEXICON_BY_CATEGORY: Readonly<Record<JamersakCategory, string>> = {
  determiner:
    "a an the this that these those my your his her its our their some any many several each every one two three four five six seven eight nine ten",
  quality:
    "nice pretty beautiful lovely wonderful good great fine bad terrible cute expensive cheap smart clean dirty sharp famous interesting delicious soft hard comfortable amazing handsome ugly useful special bright strong warm cool sweet quiet dangerous heavy safe wild fresh simple funny happy brave clever kind polite poor rich exciting boring neat tidy shiny fast slow lucky popular rare healthy friendly favorite favourite",
  size:
    "big small large little tiny huge giant enormous tall short long wide narrow high low thick thin fat slim medium massive vast miniature",
  age:
    "new old young ancient modern antique brand-new recent elderly middle-aged teenage medieval historic vintage",
  color:
    "blue black white red green yellow brown pink purple orange gray grey golden silvery dark pale beige cream violet navy turquoise colorful colourful",
  nationality:
    "italian iranian persian asian german french english british american japanese chinese turkish spanish russian indian arabic arabian european african greek roman swiss korean canadian australian mexican brazilian egyptian dutch swedish polish irish scottish local foreign",
  material:
    "cotton metal wooden wood silk plastic leather wool woolen woollen glass paper stone iron steel gold silver copper bronze clay ceramic rubber nylon linen velvet denim marble brick bamboo diamond crystal cardboard aluminum aluminium",
};

const WORD_CATEGORY_MAP: ReadonlyMap<string, JamersakCategory> = new Map(
  (Object.entries(LEXICON_BY_CATEGORY) as [JamersakCategory, string][]).flatMap(
    ([cat, list]) => list.split(" ").map((w) => [w, cat] as const),
  ),
);

const NON_HEAD_NOUNS = new Set(
  "in on at to for with from of by about into is am are was were be been and or but very so".split(" "),
);

interface RawToken { raw: string; lower: string; index: number; classified?: JamersakToken }

function tokenizePhrase(phrase: string): RawToken[] {
  const tokens: RawToken[] = [];
  for (const part of phrase.trim().split(/\s+/).filter(Boolean)) {
    const cleaned = part.replace(/^[^a-zA-Z0-9'-]+|[^a-zA-Z0-9'-]+$/g, "");
    if (!cleaned) continue;
    const lower = cleaned.toLowerCase();
    const category = WORD_CATEGORY_MAP.get(lower);
    const index = tokens.length;
    tokens.push({
      raw: cleaned, lower, index,
      classified: category
        ? { raw: cleaned, lower, category, rank: CATEGORY_RANK[category], index }
        : undefined,
    });
  }
  return tokens;
}

function extractModifierRuns(tokens: readonly RawToken[]): JamersakToken[][] {
  const runs: JamersakToken[][] = [];
  let current: JamersakToken[] = [];
  for (const tok of tokens) {
    if (tok.classified) {
      current.push(tok.classified);
    } else if (current.length > 0) {
      runs.push(current);
      current = [];
    }
  }
  if (current.length > 0) runs.push(current);
  return runs;
}

function diagnoseRun(run: readonly JamersakToken[]): string | undefined {
  let seenAdjective = false;
  for (const tok of run) {
    if (tok.rank === 0 && seenAdjective) {
      return `معرف (${tok.raw}) باید در ابتدای عبارت و پیش از همهٔ صفات بیاید.`;
    }
    if (tok.rank >= 1) seenAdjective = true;
  }
  const adjs = run.filter((t) => t.rank >= 1);
  for (let i = 1; i < adjs.length; i++) {
    const prev = adjs[i - 1]!;
    const curr = adjs[i]!;
    if (prev.rank > curr.rank) {
      return `در رمز جمرساک، صفت ${JAMERSAK_CATEGORY_LABEL_FA[prev.category]} (${prev.raw}) باید به اسم نزدیک‌تر از صفت ${JAMERSAK_CATEGORY_LABEL_FA[curr.category]} (${curr.raw}) قرار گیرد.`;
    }
  }
  return undefined;
}

/** تشخیص دقیق جابه‌جایی رده‌های صفات جمرساک یا قرارگیری معرف در میان صفات */
export function diagnoseJamersakMismatch(phrase: string): string | undefined {
  const tokens = tokenizePhrase(phrase);
  const runs = extractModifierRuns(tokens);
  for (const run of runs) {
    const msg = diagnoseRun(run);
    if (msg) return msg;
  }
  const last = tokens[tokens.length - 1]?.classified;
  if (last && last.rank === 0 && runs.some((r) => r.some((t) => t.rank >= 1))) {
    return `معرف (${last.raw}) باید در ابتدای عبارت و پیش از همهٔ صفات بیاید.`;
  }
  return undefined;
}

/** تحلیل ساختاری عبارت اسمی جمرساک برای بررسی بازیابی آفلاین */
export function analyzeJamersakPhrase(phrase: string): JamersakPhraseAnalysis {
  const tokens = tokenizePhrase(phrase);
  const runs = extractModifierRuns(tokens);
  const primaryRun = runs.reduce<JamersakToken[]>(
    (best, run) => (run.filter((t) => t.rank >= 1).length > best.filter((t) => t.rank >= 1).length ? run : best),
    runs[0] ?? [],
  );
  const first = primaryRun[0];
  const hasLeadingDeterminer = Boolean(first && first.rank === 0);
  const adjectiveTokens = primaryRun.filter((t) => t.rank >= 1);
  const distinctCategories = Array.from(new Set(adjectiveTokens.map((t) => t.category)));
  const mismatchFa = diagnoseJamersakMismatch(phrase);
  const lastAdj = adjectiveTokens[adjectiveTokens.length - 1];
  const nextTok = lastAdj ? tokens[lastAdj.index + 1] : undefined;
  const hasTrailingNoun = Boolean(nextTok && !nextTok.classified && !NON_HEAD_NOUNS.has(nextTok.lower));
  return {
    hasLeadingDeterminer, determinerWord: hasLeadingDeterminer ? first!.raw : undefined,
    adjectiveTokens, distinctCategories, isOrderValid: !mismatchFa, hasTrailingNoun, mismatchFa,
  };
}
