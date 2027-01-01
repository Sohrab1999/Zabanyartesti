import crypto from "node:crypto";
import { cleanHeadword } from "@/lib/word-clean";

export const FEEDBACK_CATEGORIES = ["meaning", "example", "pronunciation", "other"] as const;
export type FeedbackCategory = (typeof FEEDBACK_CATEGORIES)[number];

export const FEEDBACK_SURFACES = ["popover", "dictionary"] as const;
export type FeedbackSurface = (typeof FEEDBACK_SURFACES)[number];

export const FEEDBACK_CATEGORY_LABELS: Record<FeedbackCategory, string> = {
  meaning: "خطای معنی / پیشنهاد بهتر",
  example: "مثال یا ترجمهٔ جمله",
  pronunciation: "تلفظ یا فونتیک",
  other: "سایر موارد",
};

const REPORTER_KEY_RE = /^[a-zA-Z0-9_-]{6,80}$/;
const BOOK_ID_RE = /^[a-z0-9-]{2,40}$/;

function normalizeSpaces(raw: string): string {
  return raw.replace(/[\u200B-\u200D\uFEFF]/g, "").replace(/\s+/g, " ").trim();
}

export function cleanFeedbackHeadword(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const cleaned = cleanHeadword(raw);
  const fallback = normalizeSpaces(raw).toLowerCase();
  const out = cleaned || fallback;
  return out.length >= 1 && out.length <= 80 ? out : "";
}

export function cleanFeedbackText(raw: unknown, min: number, max: number): string {
  if (typeof raw !== "string") return "";
  const out = normalizeSpaces(raw);
  if (out.length < min || out.length > max) return "";
  return out;
}

export function cleanOptionalText(raw: unknown, max: number): string | null {
  if (typeof raw !== "string") return null;
  const out = normalizeSpaces(raw);
  return out ? out.slice(0, max) : null;
}

export function cleanReporterKey(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const s = raw.trim();
  return REPORTER_KEY_RE.test(s) ? s : "";
}

export function cleanOptionalBookId(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const s = raw.trim().toLowerCase();
  return BOOK_ID_RE.test(s) ? s : null;
}

export function parseFeedbackCategory(raw: unknown): FeedbackCategory | null {
  if (typeof raw !== "string") return null;
  const v = raw.trim().toLowerCase() as FeedbackCategory;
  return (FEEDBACK_CATEGORIES as readonly string[]).includes(v) ? v : null;
}

export function parseFeedbackSurface(raw: unknown): FeedbackSurface {
  return raw === "popover" ? "popover" : "dictionary";
}

/** بررسی امن و زمان‌ثابت توکن مدیریتی سرور از طریق process.env.DICT_ADMIN_TOKEN */
export function verifyDictAdminToken(req: Pick<Request, "headers">): boolean {
  const expected = process.env.DICT_ADMIN_TOKEN?.trim();
  if (!expected || expected.length < 12) return false;
  const provided = req.headers.get("x-admin-token")?.trim() ?? "";
  if (!provided) return false;
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(provided, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
