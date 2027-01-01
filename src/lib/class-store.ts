"use client";

import { faNum } from "./utils";
import { createPersistedStore } from "./persisted-store";
import { safeReadJson } from "./safe-json";

export { faNum };
export {
  useClassStatePoll,
  type ClassroomInfo,
  type ClassConnStatus,
  type ClassMember,
  type ClassAssignment,
  type ClassNotification,
  type ClassProblem,
  type LiveInfo,
  type ClassState,
  type LiveQuestion,
  type LiveAnswered,
  type StudentLivePayload,
  type LiveLeaderRow,
  type TeacherLivePayload,
} from "./class-poll";

/**
 * استور کلاس مجازی — شناسهٔ دستگاه (`visionone:class-key`)، نشست فعال (`visionone:class-session`)
 * و فهرست کلاس‌های متعلق به معلم (`visionone:teacher-classes`) برای تثبیت مالکیت بین دستگاه‌ها.
 */

export type ClassRole = "teacher" | "student";

export function fmtClock(ts: number): string {
  return new Date(ts).toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export function fmtJalaliDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("fa-IR");
  } catch {
    return "";
  }
}

export async function readApiError(res: Response, fallback: string): Promise<string> {
  const j = await safeReadJson<{ error?: string; message?: string }>(res);
  return j?.error || j?.message || fallback;
}

const DEVICE_KEY = "visionone:class-key";

export function getClassKey(): string {
  try {
    let k = localStorage.getItem(DEVICE_KEY);
    if (!k) {
      k =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `dev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(DEVICE_KEY, k);
    }
    return k;
  } catch {
    return `tmp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

export interface ClassSession {
  code: string;
  role: ClassRole;
  key: string;
  name?: string;
  recoveryPin?: string;
}

export interface OwnedTeacherClass {
  code: string;
  key: string;
  name: string;
  recoveryPin?: string;
  createdAt: string;
}

/**
 * استخراج قطعی پین بازیابی ۸ کاراکتری معلم از روی کلید معلم یا نشست فعال
 */
export function getTeacherRecoveryPin(
  source: { key: string; recoveryPin?: string } | string,
): string {
  if (typeof source !== "string" && source.recoveryPin && source.recoveryPin.trim().length === 8) {
    return source.recoveryPin.trim().toUpperCase();
  }
  const rawKey = typeof source === "string" ? source : source.key;
  return rawKey.replace(/[^a-zA-Z0-9]/g, "").slice(0, 8).toUpperCase();
}

const SESSION_KEY = "visionone:class-session";
const TEACHER_CLASSES_KEY = "visionone:teacher-classes";

const sessionStore = createPersistedStore<ClassSession | null>({
  key: SESSION_KEY,
  initial: null,
  parse: (raw) => {
    const parsed = JSON.parse(raw) as ClassSession;
    return parsed &&
      typeof parsed.code === "string" &&
      typeof parsed.key === "string" &&
      (parsed.role === "teacher" || parsed.role === "student")
      ? {
          ...parsed,
          recoveryPin:
            parsed.role === "teacher" ? getTeacherRecoveryPin(parsed) : undefined,
        }
      : null;
  },
  serialize: (session) => (session ? JSON.stringify(session) : null),
});

const teacherClassesStore = createPersistedStore<OwnedTeacherClass[]>({
  key: TEACHER_CLASSES_KEY,
  initial: [],
  parse: (raw) => {
    const arr = JSON.parse(raw) as OwnedTeacherClass[];
    if (!Array.isArray(arr)) return [];
    return arr
      .filter((c) => c && typeof c.code === "string" && typeof c.key === "string")
      .map((c) => ({ ...c, recoveryPin: getTeacherRecoveryPin(c) }));
  },
  serialize: (list) => JSON.stringify(list),
});

export function saveOwnedTeacherClass(entry: {
  code: string;
  key: string;
  name: string;
  recoveryPin?: string;
}): void {
  const prev = teacherClassesStore.get();
  const filtered = prev.filter((c) => c.code !== entry.code);
  const pin = getTeacherRecoveryPin(entry);
  teacherClassesStore.set(
    [
      {
        code: entry.code,
        key: entry.key,
        name: entry.name,
        recoveryPin: pin,
        createdAt: new Date().toISOString(),
      },
      ...filtered,
    ].slice(0, 20),
  );
}

export function removeOwnedTeacherClass(code: string): void {
  teacherClassesStore.set(teacherClassesStore.get().filter((c) => c.code !== code));
}

export function useOwnedTeacherClasses(): OwnedTeacherClass[] {
  return teacherClassesStore.useValue();
}

export function setClassSession(session: ClassSession | null): void {
  if (session?.role === "teacher") {
    const pin = getTeacherRecoveryPin(session);
    saveOwnedTeacherClass({
      code: session.code,
      key: session.key,
      name: session.name ?? "کلاس من",
      recoveryPin: pin,
    });
    sessionStore.set({ ...session, recoveryPin: pin });
    return;
  }
  sessionStore.set(session);
}

export function useClassSession(): ClassSession | null {
  return sessionStore.useValue();
}

export function toEnDigits(v: string): string {
  return v
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
}
