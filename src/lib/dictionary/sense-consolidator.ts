import { normalizeExampleKey } from "./bilingual-corpus";
import { normFa, normalizeFaDisplay, PERSIAN_RE, posFamilyOf } from "./local-aggregator-suggest";
import type { DictSense, DictSenseExample, UniversalDictEntry } from "./types";

const FA_STOP_TOKENS = new Set(["از", "به", "در", "با", "برای", "یک", "یا", "و", "را", "که", "چیزی", "کسی", "موی", "سر"]);
const FA_VERB_END_RE =
  /(?:کردن|شدن|دادن|زدن|گرفتن|داشتن|بودن|رفتن|آمدن|آوردن|یافتن|انداختن|کشیدن|ساختن|نوشتن|خواندن|دیدن|شنیدن|گفتن|بردن|ماندن|گذاشتن|خوردن|پوشیدن|فروختن|خریدن|دانستن|توانستن|خواستن|نمودن|گردیدن|فرستادن|رسیدن|رساندن|نشستن|ایستادن|دویدن|پریدن|شکستن|بستن|شستن|پختن|ریختن)$/;
const UK_ONLY_IPA_RE = /əʊ|ɒ|ɪə|eə|ʊə|ɜː(?!r)/;
const NOUN_PRE_RE = /^(?:a|an|the|my|your|his|her|its|our|their|this|that|these|those|some|any|no|every|each|own|new|old|good|bad|big|small|red|blue|white|black|wooden|plastic|silver|gold)$/;
const VERB_PRE_RE = /^(?:to|will|would|can|could|should|must|may|might|do|does|did|don't|doesn't|didn't|please|let's|and|or|i|you|we|they)$/;
const VERB_NEXT_RE = /^(?:my|your|his|her|its|our|their|the|a|an|it|them|me|him|us|up|down|out|through|back)$/;

/** تبدیل قاعده‌مند نمادهای صرفاً بریتیش IPA به معادل استاندارد امریکن (US) */
export function deriveUsPhoneticFromUk(uk: string): string {
  const clean = uk.trim();
  if (!clean || !UK_ONLY_IPA_RE.test(clean)) return clean;
  return clean
    .replace(/əʊ/g, "oʊ").replace(/ɪə/g, "ɪr").replace(/eə/g, "er")
    .replace(/ʊə/g, "ʊr").replace(/ɒ/g, "ɑː").replace(/ɜː(?!r)/g, "ɜːr");
}

/** تفکیک صادقانهٔ آوانگار UK و US در مدخل وقتی هر دو یکسان و حاوی نماد صرفاً بریتیش باشند */
export function normalizeEntryDialectPhonetics(entry: UniversalDictEntry): void {
  const uk = (entry.phoneticUk || "").trim();
  const us = (entry.phoneticUs || "").trim();
  if (uk && (!us || us === uk) && UK_ONLY_IPA_RE.test(uk)) entry.phoneticUs = deriveUsPhoneticFromUk(uk);
}

function faCoreTokens(raw: string): Set<string> {
  const out = new Set<string>();
  for (const part of normFa(raw).replace(/\([^)]*\)/g, " ").split(/[،,;/\-|]+/)) {
    for (const tok of part.trim().split(/\s+/)) {
      if (tok.length >= 2 && !FA_STOP_TOKENS.has(tok)) out.add(tok);
    }
  }
  return out;
}

function shareFaMeaning(a: string, b: string): boolean {
  if (!a || !b) return false;
  if (normFa(a) === normFa(b)) return true;
  const ta = faCoreTokens(a);
  const tb = faCoreTokens(b);
  for (const t of ta) if (tb.has(t)) return true;
  return false;
}

function mergeConciseFa(base: string, extra: string): string {
  const cleanBase = normalizeFaDisplay(base);
  const cleanExtra = normalizeFaDisplay(extra);
  if (!cleanExtra) return cleanBase;
  if (!cleanBase) return cleanExtra;
  const parts = cleanBase.split(/[،,;/\-]+/).map((p) => p.trim()).filter(Boolean);
  const seen = new Set(parts.map((p) => normFa(p)));
  for (const rawPart of cleanExtra.split(/[،,;/\-]+/)) {
    const p = rawPart.trim();
    const np = normFa(p);
    if (!p || !np || seen.has(np) || [...seen].some((s) => s.includes(np) || np.includes(s))) continue;
    if (parts.length >= 3) break;
    parts.push(p);
    seen.add(np);
  }
  return parts.join("، ");
}

function inferConcretePos(headword: string, sense: DictSense, entry: UniversalDictEntry): string {
  if (posFamilyOf(sense.pos)) return sense.pos;
  if (headword.includes(" ")) return "phr.";
  const faClauses = normFa(sense.meaningFa).replace(/\([^)]*\)/g, "").split(/[،,;/\-]+/).map((x) => x.trim()).filter(Boolean);
  const looksVerb = faClauses.length > 0 && faClauses.every((c) => FA_VERB_END_RE.test(c));
  const sibling = entry.senses.find((s) => s !== sense && posFamilyOf(s.pos) && shareFaMeaning(s.meaningFa, sense.meaningFa));
  if (sibling) return sibling.pos;
  if (looksVerb) return "v.";

  const distinctConcrete = new Set(entry.senses.map((s) => posFamilyOf(s.pos)).filter(Boolean));
  if (distinctConcrete.size === 1) {
    const concrete = entry.senses.find((s) => posFamilyOf(s.pos))?.pos;
    if (concrete) return concrete;
  }
  const hw = headword.toLowerCase();
  if (/(?:tion|sion|ment|ness|ity|ship|ance|ence|ism|ist)$/.test(hw) && hw.length >= 5) return "n.";
  if (/ly$/.test(hw) && hw.length >= 5) return "adv.";
  if (/(?:ful|less|ous|ive|able|ible)$/.test(hw) && hw.length >= 5) return "adj.";
  return sense.pos || "word";
}

function mergeSenseInto(target: DictSense, src: DictSense): void {
  if (!target.meaningFa && src.meaningFa) target.meaningFa = src.meaningFa;
  else if (src.meaningFa && target.meaningFa) target.meaningFa = mergeConciseFa(target.meaningFa, src.meaningFa);
  if (!target.definitionEn && src.definitionEn && !PERSIAN_RE.test(src.definitionEn)) target.definitionEn = src.definitionEn;
  if (!target.naturalFa && src.naturalFa) target.naturalFa = src.naturalFa;
  if (!target.pattern && src.pattern) target.pattern = src.pattern;
  if (!target.usageNoteFa && src.usageNoteFa) target.usageNoteFa = src.usageNoteFa;
  if (!target.commonMistakeFa && src.commonMistakeFa) target.commonMistakeFa = src.commonMistakeFa;
  if (!target.register && src.register) target.register = src.register;
  if (!posFamilyOf(target.pos) && posFamilyOf(src.pos)) target.pos = src.pos;
  for (const ex of src.examples) {
    if (ex.en && !target.examples.some((e) => normalizeExampleKey(e.en) === normalizeExampleKey(ex.en))) target.examples.push(ex);
  }
}

/** یکپارچه‌سازی حس‌های تکراری هم‌نقش، پاک‌سازی نقش‌های خام و حذف حس‌های خالیِ افزونه */
export function consolidateEntrySenses(entry: UniversalDictEntry): void {
  for (const s of entry.senses) s.pos = inferConcretePos(entry.headword, s, entry);
  if (entry.senses.length <= 1) return;

  const merged: DictSense[] = [];
  for (const incoming of entry.senses) {
    const inFam = posFamilyOf(incoming.pos);
    const target = merged.find((ex) => {
      const exFam = posFamilyOf(ex.pos);
      if (inFam && exFam && inFam !== exFam) return false;
      if (shareFaMeaning(ex.meaningFa, incoming.meaningFa)) return true;
      return Boolean(
        (ex.definitionEn && incoming.definitionEn && ex.definitionEn.toLowerCase() === incoming.definitionEn.toLowerCase()) ||
        (!ex.definitionEn && incoming.definitionEn && !incoming.meaningFa) ||
        (!incoming.definitionEn && ex.definitionEn && !ex.meaningFa),
      );
    });
    if (target) mergeSenseInto(target, incoming);
    else merged.push({ ...incoming, examples: [...incoming.examples] });
  }

  const cleaned = merged.filter((s, idx) => {
    if ((s.examples.length > 0 || s.definitionEn) || merged.length <= 1) return true;
    const fam = posFamilyOf(s.pos);
    return !merged.some(
      (o, oIdx) => oIdx !== idx && (o.examples.length > 0 || o.definitionEn) &&
        ((fam && posFamilyOf(o.pos) === fam) || shareFaMeaning(o.meaningFa, s.meaningFa)),
    );
  });
  entry.senses = cleaned.length > 0 ? cleaned : merged;
}

function detectExamplePosCue(en: string, headword: string): "n" | "v" | null {
  const hw = headword.trim().toLowerCase();
  if (!hw || hw.includes(" ") || hw.length < 3) return null;
  const words = en.toLowerCase().replace(/[^a-z'\s]/g, " ").split(/\s+/).filter(Boolean);
  for (let i = 0; i < words.length; i++) {
    const w = words[i]!;
    if (w === `${hw}ed` || w === `${hw}ing`) return "v";
    if (w !== hw && w !== `${hw}s` && w !== `${hw}es`) continue;
    const prev = i > 0 ? words[i - 1]! : "";
    const next = i + 1 < words.length ? words[i + 1]! : "";
    if (NOUN_PRE_RE.test(prev)) return "n";
    if (VERB_PRE_RE.test(prev) && VERB_NEXT_RE.test(next)) return "v";
  }
  return null;
}

/** جابه‌جایی مثال‌هایی که آشکارا به نقش دستوری دیگر (اسم ↔ فعل) تعلق دارند */
export function alignExamplesToSensePos(entry: UniversalDictEntry): void {
  if (entry.senses.length < 2 || entry.headword.includes(" ")) return;
  const nounSense = entry.senses.find((s) => posFamilyOf(s.pos) === "n");
  const verbSense = entry.senses.find((s) => posFamilyOf(s.pos) === "v");
  if (!nounSense || !verbSense) return;

  for (const sense of [nounSense, verbSense]) {
    const expected = posFamilyOf(sense.pos) as "n" | "v";
    const other = expected === "n" ? verbSense : nounSense;
    const stay: DictSenseExample[] = [];
    for (const ex of sense.examples) {
      const cue = detectExamplePosCue(ex.en, entry.headword);
      if (cue && cue !== expected) {
        if (!other.examples.some((o) => normalizeExampleKey(o.en) === normalizeExampleKey(ex.en))) other.examples.push(ex);
      } else {
        stay.push(ex);
      }
    }
    sense.examples = stay;
  }
}

/** تشخیص شباهت زیاد (شبه‌تکراری از یک داستان) بین دو جملهٔ انگلیسی */
export function isNearDuplicateSentence(a: string, b: string): boolean {
  const wa = normalizeExampleKey(a).split(" ").filter((w) => w.length >= 2);
  const wb = normalizeExampleKey(b).split(" ").filter((w) => w.length >= 2);
  if (wa.length < 5 || wb.length < 5) return false;
  const shorter = wa.length <= wb.length ? wa : wb;
  const longerStr = ` ${(wa.length <= wb.length ? wb : wa).join(" ")} `;
  for (let i = 0; i <= shorter.length - 5; i++) {
    if (longerStr.includes(` ${shorter.slice(i, i + 5).join(" ")} `)) return true;
  }
  const setA = new Set(wa);
  const setB = new Set(wb);
  let shared = 0;
  for (const w of setA) if (setB.has(w)) shared++;
  return shared / Math.min(setA.size, setB.size) >= 0.72;
}
