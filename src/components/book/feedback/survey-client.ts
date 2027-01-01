import { toast } from "sonner";
import { getClassKey, readApiError } from "@/lib/class-store";
import { enqueueOffline } from "@/lib/offline-queue";
import { notifySurveyUpdated } from "@/lib/suggestion-votes-store";

export const DONE_KEY = "visionone:survey-done";
export const LAST_SCORE_KEY = "visionone:survey-last-score";
export const POSTPONE_KEY = "visionone:survey-postpone";

export function saveSurveyDone(score: number): void {
  try {
    localStorage.setItem(DONE_KEY, "1");
    localStorage.setItem(LAST_SCORE_KEY, String(score));
  } catch { /* noop */ }
}

export function readLastSurveyScore(): number {
  try {
    const n = Number(localStorage.getItem(LAST_SCORE_KEY) || "0");
    return Number.isInteger(n) && n >= 1 && n <= 5 ? n : 0;
  } catch {
    return 0;
  }
}

export async function submitSurveyResponse(score: number, rawText: string): Promise<boolean> {
  const payload = {
    score,
    text: rawText.trim() ? rawText.trim() : undefined,
    userKey: getClassKey(),
  };
  try {
    const res = await fetch("/api/survey", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      saveSurveyDone(score);
      notifySurveyUpdated();
      toast.success("ممنون از ثبت امتیازت!");
      return true;
    }
    if (res.status >= 500) {
      enqueueOffline({ url: "/api/survey", method: "POST", body: payload });
      saveSurveyDone(score);
      toast.success("نظرت در صف آفلاین ذخیره شد و با اتصال اینترنت ارسال می‌شود");
      return true;
    }
    toast.error(await readApiError(res, "الان ثبت نشد — کمی بعد دوباره امتحان کن"));
    return false;
  } catch {
    enqueueOffline({ url: "/api/survey", method: "POST", body: payload });
    saveSurveyDone(score);
    toast.success("نظرت در صف آفلاین ذخیره شد و با اتصال اینترنت ارسال می‌شود");
    return true;
  }
}
