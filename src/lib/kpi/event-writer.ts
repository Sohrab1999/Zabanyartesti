/**
 * نویسندهٔ پایدار و غیرمسدودکنندهٔ رویدادهای KPI بازی‌ها (`data/kpi-events.jsonl`).
 *
 * هدف (فاز ۲ — P2-1): حذف وابستگی شکننده به هدایت دستی `stdout > dev.log`
 * تا رویدادهای `game_session_*` و `game_srs_seed` در تمام محیط‌های اجرا
 * به‌صورت پایدار ذخیره، قابل تجمیع و قابل چرخش باشند.
 */

import {
  appendFileSync,
  copyFileSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  truncateSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { gzipSync } from "node:zlib";

export const KPI_EVENT_MESSAGES = new Set([
  "game_session_start",
  "game_session_end",
  "game_session_abandon",
  "game_srs_seed",
]);

const DEFAULT_KEEP_ARCHIVES = 7;

export function isKpiEventMessage(message: unknown): boolean {
  return typeof message === "string" && KPI_EVENT_MESSAGES.has(message);
}

/** مسیر فایل زندهٔ رویدادهای KPI (قابل override از طریق env برای تست ایزوله) */
export function getKpiEventsPath(): string {
  const override = process.env.VISIONONE_KPI_EVENTS_PATH?.trim();
  if (override) return override;
  return join(process.cwd(), "data", "kpi-events.jsonl");
}

/**
 * افزودن یک خط JSON ساختاریافته به فایل پایدار `kpi-events.jsonl`.
 * در صورت بروز خطای دیسک/مجوز، هرگز استثنا پرتاب نمی‌کند تا مسیر تله‌متری امن بماند.
 */
export function appendKpiEventLine(jsonLine: string, targetPath = getKpiEventsPath()): boolean {
  try {
    const clean = jsonLine.trim();
    if (!clean || clean[0] !== "{") return false;
    mkdirSync(dirname(targetPath), { recursive: true });
    appendFileSync(targetPath, `${clean}\n`, "utf8");
    return true;
  } catch {
    return false;
  }
}

/**
 * چرخش `copytruncate` برای `kpi-events.jsonl` هنگام عبور از آستانهٔ حجم.
 * خروجی: نام فایل آرشیو ساخته‌شده یا `null`.
 */
export function rotateKpiEventsIfNeeded(
  maxBytes = 8 * 1024 * 1024,
  targetPath = getKpiEventsPath(),
  keepArchives = DEFAULT_KEEP_ARCHIVES,
): string | null {
  try {
    const st = statSync(targetPath);
    if (st.size <= maxBytes) return null;

    const dir = dirname(targetPath);
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
    const plain = `${targetPath}.${stamp}.jsonl`;
    const gz = `${plain}.gz`;

    copyFileSync(targetPath, plain);
    writeFileSync(gz, gzipSync(readFileSync(plain)));
    unlinkSync(plain);
    truncateSync(targetPath, 0);

    const baseName = targetPath.split("/").pop() ?? "kpi-events.jsonl";
    const escapedBase = baseName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const archiveRe = new RegExp(`^${escapedBase}\\..+\\.jsonl\\.gz$`);

    const archives = readdirSync(/*turbopackIgnore: true*/ dir)
      .filter((f) => archiveRe.test(f))
      .sort()
      .reverse();

    for (const f of archives.slice(keepArchives)) {
      try {
        unlinkSync(join(/*turbopackIgnore: true*/ dir, f));
      } catch {
        /* هرس هرگز جریان را نمی‌شکند */
      }
    }

    return gz.split("/").pop() ?? gz;
  } catch {
    return null;
  }
}
