export interface TeacherExample {
  en: string;
  fa: string;
}

export interface ParsedTeacherReply {
  mainPoint: string | null;
  examples: TeacherExample[];
  goldenTip: string | null;
  fallbackText: string;
}

const MAIN_HEADER = /^نکته[‌ٔ\s]*اصلی\s*[:：]?\s*(.*)$/;
const EXAMPLES_HEADER = /^مثال[‌\s]*ها\s*[:：]?\s*(.*)$/;
const TIP_HEADER = /^(?:💡\s*)?نکته[‌ٔ\s]*طلایی\s*[:：]?\s*(.*)$/;
const ITEM_PREFIX = /^[\s۰-۹0-9.)\-–—•*]+/;

function stripBold(line: string): string {
  return line.replace(/\*\*/g, "").trim();
}

function cleanFa(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("(") && trimmed.endsWith(")")) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function splitExampleLine(line: string): TeacherExample | null {
  const cleaned = stripBold(line).replace(ITEM_PREFIX, "").trim();
  if (!cleaned) return null;
  const latinCount = (cleaned.match(/[a-zA-Z]/g) ?? []).length;
  if (latinCount < 3) return null;

  const dashMatch = cleaned.match(/^(.+?)\s+[—–-]\s+(.+)$/);
  if (dashMatch) {
    return { en: dashMatch[1].trim(), fa: cleanFa(dashMatch[2]) };
  }

  const parenMatch = cleaned.match(/^(.+?)\s*\(([^()]*[\u0600-\u06FF][^()]*)\)\s*$/);
  if (parenMatch) {
    return { en: parenMatch[1].trim(), fa: parenMatch[2].trim() };
  }

  return { en: cleaned, fa: "" };
}

/**
 * Parses a structured Persian/English AI Teacher reply into mainPoint,
 * interactive English/Persian example cards, and a golden tip box.
 */
export function parseTeacherReply(reply: string): ParsedTeacherReply {
  const raw = (reply ?? "").trim();
  if (!raw) {
    return { mainPoint: null, examples: [], goldenTip: null, fallbackText: "" };
  }

  const mainLines: string[] = [];
  const tipLines: string[] = [];
  const examples: TeacherExample[] = [];
  let section: "none" | "main" | "examples" | "tip" = "none";

  for (const rawLine of raw.split("\n")) {
    const line = stripBold(rawLine);
    if (!line) continue;

    const mMain = line.match(MAIN_HEADER);
    if (mMain) {
      section = "main";
      if (mMain[1].trim()) mainLines.push(mMain[1].trim());
      continue;
    }

    const mEx = line.match(EXAMPLES_HEADER);
    if (mEx) {
      section = "examples";
      const rest = mEx[1].trim();
      if (rest) {
        const parsed = splitExampleLine(rest);
        if (parsed) examples.push(parsed);
      }
      continue;
    }

    const mTip = line.match(TIP_HEADER);
    if (mTip) {
      section = "tip";
      if (mTip[1].trim()) tipLines.push(mTip[1].trim());
      continue;
    }

    if (section === "main") {
      mainLines.push(line);
    } else if (section === "tip") {
      tipLines.push(line);
    } else if (section === "examples") {
      const parsed = splitExampleLine(line);
      if (parsed) examples.push(parsed);
      else if (examples.length > 0 && !examples[examples.length - 1].fa) {
        examples[examples.length - 1] = {
          ...examples[examples.length - 1],
          fa: cleanFa(line),
        };
      }
    } else {
      const maybeEx = splitExampleLine(line);
      if (maybeEx && ITEM_PREFIX.test(line)) examples.push(maybeEx);
      else mainLines.push(line);
    }
  }

  return {
    mainPoint: mainLines.length > 0 ? mainLines.join(" ") : null,
    examples,
    goldenTip: tipLines.length > 0 ? tipLines.join(" ") : null,
    fallbackText: raw,
  };
}
