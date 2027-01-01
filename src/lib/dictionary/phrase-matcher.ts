import type { UniversalDictEntry } from "./types";

const CORE_VERB_FORMS: Record<string, string[]> = {
  be: ["be", "am", "is", "are", "was", "were", "been", "being"],
  have: ["have", "has", "had", "having"],
  do: ["do", "does", "did", "done", "doing"],
  go: ["go", "goes", "went", "gone", "going"],
  get: ["get", "gets", "got", "gotten", "getting"],
  make: ["make", "makes", "made", "making"],
  take: ["take", "takes", "took", "taken", "taking"],
  give: ["give", "gives", "gave", "given", "giving"],
  come: ["come", "comes", "came", "coming"],
  put: ["put", "puts", "putting"],
  keep: ["keep", "keeps", "kept", "keeping"],
  pay: ["pay", "pays", "paid", "paying"],
  sit: ["sit", "sits", "sat", "sitting"],
  stand: ["stand", "stands", "stood", "standing"],
  run: ["run", "runs", "ran", "running"],
  set: ["set", "sets", "setting"],
  fall: ["fall", "falls", "fell", "fallen", "falling"],
  find: ["find", "finds", "found", "finding"],
  feel: ["feel", "feels", "felt", "feeling"],
  tell: ["tell", "tells", "told", "telling"],
  say: ["say", "says", "said", "saying"],
  see: ["see", "sees", "saw", "seen", "seeing"],
  leave: ["leave", "leaves", "left", "leaving"],
  lose: ["lose", "loses", "lost", "losing"],
  break: ["break", "breaks", "broke", "broken", "breaking"],
  catch: ["catch", "catches", "caught", "catching"],
  spend: ["spend", "spends", "spent", "spending"],
  bring: ["bring", "brings", "brought", "bringing"],
  hold: ["hold", "holds", "held", "holding"],
  grow: ["grow", "grows", "grew", "grown", "growing"],
  wake: ["wake", "wakes", "woke", "woken", "waking"],
  wear: ["wear", "wears", "wore", "worn", "wearing"],
  write: ["write", "writes", "wrote", "written", "writing"],
};

const STOP_TOKENS = new Set([
  "a", "an", "the", "to", "of", "in", "on", "at", "by", "for", "with", "from", "into",
  "onto", "out", "up", "down", "off", "over", "about", "as", "or", "and", "it", "be",
  "sb", "sth", "someone", "somebody", "something", "one's", "ones", "your", "my", "his", "her", "our", "their",
]);

const PLACEHOLDER_TOKENS = new Set(["sb", "sth", "someone", "somebody", "something", "one's", "ones", "someone's", "somebody's", "sb's"]);
const POSSESSIVE_TOKENS = new Set(["one's", "ones", "someone's", "somebody's", "sb's", "your", "my", "his", "her", "our", "their"]);
const SEPARABLE_OBJ_TOKENS = new Set(["it", "him", "her", "them"]);

export interface VerbLookupMaps {
  baseToForms: Map<string, Set<string>>;
  formToBase: Map<string, string>;
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function regularInflectionsOf(word: string): string[] {
  const out = [word, `${word}s`, `${word}es`, `${word}ed`, `${word}ing`];
  if (word.endsWith("e") && word.length > 2) out.push(`${word}d`, `${word.slice(0, -1)}ing`);
  if (word.endsWith("y") && word.length > 2) out.push(`${word.slice(0, -1)}ies`, `${word.slice(0, -1)}ied`);
  return out;
}

/** ساخت نقشهٔ دوطرفهٔ صرف افعال بی‌قاعده از داده‌های واقعی ۱۱ کتاب + افعال کمکی پایه */
export function buildVerbLookupMaps(entries: Map<string, UniversalDictEntry>): VerbLookupMaps {
  const baseToForms = new Map<string, Set<string>>();
  const formToBase = new Map<string, string>();

  const register = (base: string, forms: string[]) => {
    const cleanBase = base.toLowerCase().trim();
    if (!cleanBase) return;
    const set = baseToForms.get(cleanBase) ?? new Set<string>([cleanBase]);
    baseToForms.set(cleanBase, set);
    for (const raw of forms) {
      const f = raw.toLowerCase().trim();
      if (!f || f.includes(" ")) continue;
      set.add(f);
      if (f !== cleanBase && !formToBase.has(f)) formToBase.set(f, cleanBase);
    }
  };

  for (const [base, forms] of Object.entries(CORE_VERB_FORMS)) register(base, forms);
  for (const entry of entries.values()) {
    if (!entry.irregularForms) continue;
    const { base, past, participle } = entry.irregularForms;
    const pieces = [base, past, participle].flatMap((p) => p.split(/[\/,]/));
    register(base, [...pieces, ...regularInflectionsOf(base.toLowerCase())]);
  }
  return { baseToForms, formToBase };
}

/** کلیدهای جست‌وجوی یک توکن انگلیسی (ریشه‌های باقاعده + ریشهٔ فعل بی‌قاعده) */
export function expandIndexTokenKeys(token: string, formToBase?: Map<string, string>): string[] {
  const keys = [token];
  const irregBase = formToBase?.get(token);
  if (irregBase) keys.push(irregBase);
  if (token.length > 4 && token.endsWith("ies")) keys.push(`${token.slice(0, -3)}y`);
  else if (token.length > 4 && token.endsWith("ied")) keys.push(`${token.slice(0, -3)}y`);
  else if (token.length > 4 && token.endsWith("ing")) {
    const stem = token.slice(0, -3);
    keys.push(stem, `${stem}e`);
    if (stem.length > 2 && stem[stem.length - 1] === stem[stem.length - 2]) keys.push(stem.slice(0, -1));
  } else if (token.length > 4 && token.endsWith("ed")) {
    const stem = token.slice(0, -2);
    keys.push(stem, token.slice(0, -1));
    if (stem.length > 2 && stem[stem.length - 1] === stem[stem.length - 2]) keys.push(stem.slice(0, -1));
  } else if (token.length > 4 && token.endsWith("es")) {
    keys.push(token.slice(0, -2), token.slice(0, -1));
  } else if (token.length > 3 && token.endsWith("s")) {
    keys.push(token.slice(0, -1));
  }
  return keys;
}

function buildSingleWordPattern(w: string, baseToForms?: Map<string, Set<string>>): string {
  const forms = baseToForms?.get(w) ?? (w in CORE_VERB_FORMS ? new Set(CORE_VERB_FORMS[w]) : undefined);
  if (forms) return `(?:${[...forms].map(escapeRe).join("|")})`;

  const esc = escapeRe(w);
  const alts = [`${esc}(?:s|es|ed|ing|d|er|est)?`];
  if (w.endsWith("e") && w.length > 2) {
    alts.push(`${escapeRe(w.slice(0, -1))}(?:ing|ed|er|est)`);
  }
  if (/[^aeiou]y$/.test(w) && w.length > 2) {
    alts.push(`${escapeRe(w.slice(0, -1))}(?:ies|ied|ier|iest)`);
  }
  if (/[^aeiou][aeiou][bdgmnprt]$/.test(w) && w.length >= 3 && !/(?:aw|ew|ow|ay|ey|oy)$/.test(w)) {
    alts.push(`${esc}${w[w.length - 1]}(?:ed|ing|er|est)`);
  }
  return alts.length === 1 ? alts[0]! : `(?:${alts.join("|")})`;
}

function buildTokenRe(tok: string, isHead: boolean, isTail: boolean, baseToForms?: Map<string, Set<string>>): string {
  if (tok.includes("-")) {
    const segs = tok.split("-").filter(Boolean);
    if (segs.length >= 2) {
      return segs.map((s, i) => (i === segs.length - 1 && isTail ? buildSingleWordPattern(s, baseToForms) : escapeRe(s))).join("[-\\s]+");
    }
  }
  if (isHead) return buildSingleWordPattern(tok, baseToForms);
  if (isTail && tok.length >= 3 && !STOP_TOKENS.has(tok)) return buildSingleWordPattern(tok, baseToForms);
  return escapeRe(tok);
}

/** ساخت الگوی تطبیق هوشمند برای واژه‌های تک‌کلمه‌ای و عبارات چندکلمه‌ای (با پشتیبانی صرف فعل، خط تیره و جای‌نگهدار) */
export function buildEntryMatchPattern(
  headword: string,
  baseToForms?: Map<string, Set<string>>,
): { regex: RegExp; anchorToken: string } | null {
  let clean = headword.trim().toLowerCase().replace(/[\u2018\u2019]/g, "'");
  if (!clean || clean.length < 2) return null;
  if (clean.startsWith("to ") && clean.length > 5) clean = clean.slice(3).trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0 || parts.length > 8) return null;

  if (parts.length === 1) {
    const w = parts[0]!;
    if (w.includes("-")) {
      const segs = w.split("-").filter((s) => /^[a-z]{2,}$/.test(s));
      const anchor = [...segs].sort((a, b) => b.length - a.length)[0] ?? w;
      return { regex: new RegExp(`\\b${buildTokenRe(w, false, true, baseToForms)}\\b`, "i"), anchorToken: anchor };
    }
    return { regex: new RegExp(`\\b${buildSingleWordPattern(w, baseToForms)}\\b`, "i"), anchorToken: w };
  }

  const regexParts = parts.map((tok, idx) => {
    if (POSSESSIVE_TOKENS.has(tok)) return "(?:my|your|his|her|its|our|their|[a-z]+(?:'s)?)";
    if (tok === "sb" || tok === "someone" || tok === "somebody") return "[a-z]+(?:'s)?(?:\\s+[a-z]+)?";
    if (tok === "sth" || tok === "something") return "[a-z]+(?:\\s+[a-z]+){0,2}";
    if (idx > 0 && idx < parts.length - 1 && SEPARABLE_OBJ_TOKENS.has(tok)) return "(?:[a-z]+(?:'s)?(?:\\s+[a-z]+){0,2})";
    if (tok === "a" || tok === "an") return "(?:a|an|the|my|your|his|her|our|their)";
    return buildTokenRe(tok, idx === 0, idx === parts.length - 1, baseToForms);
  });

  const flatTokens = parts.flatMap((t) => (PLACEHOLDER_TOKENS.has(t) ? [] : t.split("-"))).filter((t) => /^[a-z]{2,}$/.test(t));
  if (flatTokens.length === 0) return null;
  const contentWords = flatTokens.filter((t) => !STOP_TOKENS.has(t) && !SEPARABLE_OBJ_TOKENS.has(t));
  const specific = contentWords.filter((t) => !(t in CORE_VERB_FORMS));
  const pool = specific.length > 0 ? specific : contentWords.length > 0 ? contentWords : flatTokens;
  const anchorToken = [...pool].sort((a, b) => b.length - a.length)[0]!;
  return { regex: new RegExp(`\\b${regexParts.join("[\\s/]+")}\\b`, "i"), anchorToken };
}
