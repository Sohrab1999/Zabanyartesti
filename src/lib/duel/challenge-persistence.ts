import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { CHALLENGE_TTL_MS, type GhostChallenge } from "./room-types";

const MAX_PERSISTED_CHALLENGES = 400;

/**
 * مسیر پایدار فایل چالش‌های نوبتی روی سرور.
 * مسیر هرگز از ورودی کاربر ساخته نمی‌شود تا امکان Path Traversal صفر باشد.
 */
export function getChallengesStorePath(explicitPath?: string): string {
  if (explicitPath?.trim()) return explicitPath.trim();
  const envPath = process.env.VISIONONE_DUEL_CHALLENGES_PATH?.trim();
  if (envPath) return envPath;
  return join(process.cwd(), "data", "duel-challenges.json");
}

function isValidChallengeRecord(v: unknown): v is GhostChallenge {
  if (!v || typeof v !== "object") return false;
  const r = v as Record<string, unknown>;
  return (
    typeof r.id === "string" &&
    r.id.length >= 4 &&
    typeof r.book === "string" &&
    typeof r.creatorName === "string" &&
    typeof r.createdAt === "number" &&
    Array.isArray(r.questions) &&
    r.questions.length > 0
  );
}

/**
 * بارگذاری چالش‌های معتبر (منقضی‌نشده) از فایل JSON دیسک.
 * در صورت نبود فایل یا خطای خواندن، آرایهٔ خالی برمی‌گرداند (fallback ایمن به Map حافظه).
 */
export function loadPersistedChallenges(
  now = Date.now(),
  explicitPath?: string,
): GhostChallenge[] {
  const target = getChallengesStorePath(explicitPath);
  try {
    const raw = readFileSync(/*turbopackIgnore: true*/ target, "utf8");
    const parsed = JSON.parse(raw) as unknown;
    const list = Array.isArray(parsed) ? parsed : [];
    return list
      .filter(isValidChallengeRecord)
      .filter((ch) => now - ch.createdAt <= CHALLENGE_TTL_MS)
      .slice(-MAX_PERSISTED_CHALLENGES);
  } catch {
    return [];
  }
}

/**
 * ذخیرهٔ اتمیک (write tmp + rename) چالش‌های نوبتی روی دیسک تا با ری‌استارت سرور از بین نروند.
 * در محیط‌های بدون دسترسی دیسک هرگز استثنا پرتاب نمی‌کند.
 */
export function savePersistedChallenges(
  challenges: Iterable<GhostChallenge>,
  now = Date.now(),
  explicitPath?: string,
): boolean {
  const target = getChallengesStorePath(explicitPath);
  const valid = [...challenges]
    .filter((ch) => now - ch.createdAt <= CHALLENGE_TTL_MS)
    .slice(-MAX_PERSISTED_CHALLENGES);
  try {
    mkdirSync(/*turbopackIgnore: true*/ dirname(target), { recursive: true });
    const tmp = `${target}.${process.pid}.${Date.now()}.tmp`;
    writeFileSync(/*turbopackIgnore: true*/ tmp, JSON.stringify(valid), "utf8");
    renameSync(/*turbopackIgnore: true*/ tmp, /*turbopackIgnore: true*/ target);
    return true;
  } catch {
    return false;
  }
}
