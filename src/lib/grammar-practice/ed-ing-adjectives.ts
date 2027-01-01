/**
 * واژگان‌نامهٔ خالص و تحلیلگر آفلاین مبحث `grade-11:g11-3-2` (صفات `-ed/-ing` و ۱۵ فعل ربطی منبع).
 * منبع حقیقت: جدول ۱۸ فعل (خطوط ۱۰۸۹–۱۱۰۶) و فهرست ۱۵ فعل ربطی (خطوط ۱۱۴۷–۱۱۵۱) `src/data/grade-11/grammar.ts`.
 */

export interface EdIngEntry {
  readonly base: string;
  readonly ed: string;
  readonly ing: string;
}

export const ED_ING_LEXICON: readonly EdIngEntry[] = [
  { base: "amuse", ed: "amused", ing: "amusing" },
  { base: "annoy", ed: "annoyed", ing: "annoying" },
  { base: "tire", ed: "tired", ing: "tiring" },
  { base: "bore", ed: "bored", ing: "boring" },
  { base: "comfort", ed: "comforted", ing: "comforting" },
  { base: "confuse", ed: "confused", ing: "confusing" },
  { base: "convince", ed: "convinced", ing: "convincing" },
  { base: "depress", ed: "depressed", ing: "depressing" },
  { base: "disappoint", ed: "disappointed", ing: "disappointing" },
  { base: "embarrass", ed: "embarrassed", ing: "embarrassing" },
  { base: "encourage", ed: "encouraged", ing: "encouraging" },
  { base: "excite", ed: "excited", ing: "exciting" },
  { base: "frighten", ed: "frightened", ing: "frightening" },
  { base: "interest", ed: "interested", ing: "interesting" },
  { base: "satisfy", ed: "satisfied", ing: "satisfying" },
  { base: "shock", ed: "shocked", ing: "shocking" },
  { base: "surprise", ed: "surprised", ing: "surprising" },
  { base: "worry", ed: "worried", ing: "worrying" },
];

export const LINKING_VERBS_15: readonly string[] = [
  "get", "become", "turn", "go", "grow", "to be",
  "look", "sound", "taste", "appear", "seem", "smell",
  "remain", "stay", "feel",
];

export const MORPH_SPELLING_SLIPS: Readonly<Record<string, string>> = {
  worryed: "worried", satisfyed: "satisfied", boreing: "boring", amuseing: "amusing",
  tireing: "tiring", exciteing: "exciting", confuseing: "confusing", convinceing: "convincing",
  surpriseing: "surprising", encourageing: "encouraging",
};

const ED_WORDS = ED_ING_LEXICON.map((e) => e.ed);
const ING_WORDS = ED_ING_LEXICON.map((e) => e.ing);
const ED_ALT = ED_WORDS.join("|");
const ING_ALT = ING_WORDS.join("|");
const NON_BE_LINKING_ALT = "get|gets|got|getting|become|becomes|became|becoming|turn|turns|turned|go|goes|went|gone|grow|grows|grew|grown|look|looks|looked|sound|sounds|sounded|taste|tastes|tasted|appear|appears|appeared|seem|seems|seemed|smell|smells|smelled|smelt|remain|remains|remained|stay|stays|stayed|feel|feels|felt";
const ALL_LINKING_ALT = `${NON_BE_LINKING_ALT}|am|is|are|was|were|be|been|'m|'s|'re`;
const INTENSIFIER_ALT = "(?:(?:very|so|really|quite|too|pretty|extremely|totally|completely|deeply|terribly|truly|fairly|rather|a\\s+bit)\\s+)*";
const INTENSIFIER_SET = new Set(["really", "extremely", "totally", "completely", "deeply", "terribly", "truly", "fairly", "usually", "suddenly", "finally", "recently", "nearly", "only", "probably", "certainly", "definitely", "especially", "mostly", "clearly"]);
const COMMON_ADJ_ALT = `${ED_ALT}|${ING_ALT}|cold|hot|warm|cool|calm|happy|sad|angry|good|bad|nice|fine|great|wonderful|fresh|delicious|sweet|sour|bitter|salty|quiet|silent|dark|bright|pale|red|green|yellow|old|young|strong|weak|sick|ill|healthy|ready|sure|safe|nervous|proud|shy|lonely|busy|hungry|thirsty|sleepy|awake|crazy|mad|empty|full|rich|poor|clean|dirty|dry|wet|soft|hard|loud|strange|funny|famous|popular|serious|polite|rude|kind|honest|brave|lazy|clever|smart|true|wrong|right|real|clear|easy|difficult|simple|awesome|terrible|awful|amazing|ashamed`;
const HUMAN_NOUN_ALT = "person|people|man|woman|boy|girl|teacher|speaker|brother|sister|father|mother|friend|student|neighbor|neighbour|coach|actor|singer|writer|doctor|guide|host|boss|classmate|partner|child|kid|parent|professor|lecturer|comedian|storyteller";
const HUMAN_SUBJ_ALT = `(?:i|he|she|we|they|(?:my|his|her|our|your|their|the|this|that)\\s+(?:${HUMAN_NOUN_ALT}|son|daughter|uncle|aunt|grandma|grandpa)|(?:dr|mr|mrs|ms)\\.?\\s+[a-z]+|ali|sara|reza|mina|bahram|hamid|raman|kate|peter|john|mary|tom)`;
const THING_NOUN_ALT = "movie|film|cartoon|book|story|lesson|news|game|trip|problem|test|exam|math|physics|instructions?|weather|class|speech|lecture|party|journey|day|job|work|music|song|show|match|result|exercise|homework|situation|place|room|street|it";

export interface EdIngMatchSummary {
  readonly edFound: readonly string[];
  readonly ingFound: readonly string[];
  readonly spellingSlips: readonly { readonly wrong: string; readonly expected: string }[];
  readonly hasBrokenComparative: boolean;
  readonly hasLinkingVerb: boolean;
}

export function findEdIngMatches(text: string): EdIngMatchSummary {
  const lower = text.toLowerCase();
  const tokens = lower.match(/[a-z]+/g) ?? [];
  const tokenSet = new Set(tokens);
  const edFound = ED_WORDS.filter((w) => tokenSet.has(w));
  const ingFound = ING_WORDS.filter((w) => tokenSet.has(w));
  const spellingSlips = tokens
    .filter((t) => Object.prototype.hasOwnProperty.call(MORPH_SPELLING_SLIPS, t))
    .map((wrong) => ({ wrong, expected: MORPH_SPELLING_SLIPS[wrong] }));
  const hasBrokenComparative = new RegExp(`\\bmore\\s+(?:${ED_ALT}|${ING_ALT})er\\b`, "i").test(lower);
  const hasLinkingVerb = new RegExp(`(?:\\b(?:${NON_BE_LINKING_ALT}|am|is|are|was|were|be|been)\\b|'(?:m|s|re)\\b)`, "i").test(lower);
  return { edFound, ingFound, spellingSlips, hasBrokenComparative, hasLinkingVerb };
}

export function detectAdverbAfterLinkingVerb(text: string): string | null {
  const re = new RegExp(`(?:\\b(?:${NON_BE_LINKING_ALT}|am|is|are|was|were|be|been)|'(?:m|s|re))\\s+${INTENSIFIER_ALT}([a-z]{4,}ly)\\b`, "gi");
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    const adv = m[1].toLowerCase();
    if (!INTENSIFIER_SET.has(adv)) return adv;
  }
  return null;
}

export function detectNonBeLinkingWithAdjective(text: string): { verb: string; adjective: string } | null {
  const re = new RegExp(`\\b(${NON_BE_LINKING_ALT})\\s+${INTENSIFIER_ALT}(${COMMON_ADJ_ALT})\\b`, "i");
  const m = text.match(re);
  return m ? { verb: m[1].toLowerCase(), adjective: m[2].toLowerCase() } : null;
}

export function detectHumanWithIngAdjective(text: string): boolean {
  const attrRe = new RegExp(`\\b(?:${ING_ALT})\\s+(?:${HUMAN_NOUN_ALT})s?\\b`, "i");
  const predRe = new RegExp(`\\b${HUMAN_SUBJ_ALT}\\s+(?:${ALL_LINKING_ALT})\\s+(?:(?:a|an)\\s+)?${INTENSIFIER_ALT}(?:${ING_ALT})\\b`, "i");
  return attrRe.test(text) || predRe.test(text);
}

export function detectThingWithEdAdjective(text: string): boolean {
  const predRe = new RegExp(`\\b(?:the\\s+|this\\s+|that\\s+|my\\s+|his\\s+|her\\s+|our\\s+)?(?:${THING_NOUN_ALT})\\s+(?:${ALL_LINKING_ALT})\\s+(?:not\\s+)?${INTENSIFIER_ALT}(?:${ED_ALT})\\b`, "i");
  const attrRe = new RegExp(`\\b(?:${ED_ALT})\\s+(?:${THING_NOUN_ALT})\\b`, "i");
  return predRe.test(text) || attrRe.test(text);
}
