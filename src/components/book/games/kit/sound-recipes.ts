/**
 * دستور پخت افکت‌های سینتتیک و ریاضیات گام صوتی کمبو (فاز ۱-۱ — اسکیل `audio-design`).
 * ماژول خالص بدون وابستگی به DOM یا WebAudio برای قابلیت تست واحد ۱۰۰٪.
 */

export type GameSound =
  | "correct" // جفت/پاسخ درست
  | "wrong" // پاسخ غلط
  | "click" // بازکردن کارت/کلیک خنثی
  | "record" // رکورد شخصی
  | "finish" // پایان دور
  | "tick" // تیک‌تاک تایمر
  | "shoot" // شلیک (شوتر)
  | "shootHeavy" // شلیک دژکوب سنگین — بم و پر
  | "shootPump" // شلیک پمپ زون‌کن — دوتایی پهن
  | "hit" // برخورد گلوله به هدف
  | "reload" // تعویض خشاب
  | "golden" // ظاهرشدن/شکار هدف طلایی
  | "wave" // شروع موج سخت‌تر
  | "win"; // برد نهایی

/** یک نت: آفست شروع، فرکانس (با گلیساندو اختیاری)، مدت، شکل موج و پیک گین */
export interface ToneSpec {
  at: number;
  freq: number;
  to?: number;
  dur: number;
  type?: OscillatorType;
  gain?: number;
}

/** گام پنتاتونیک ماژور بالارونده (برحسب نیم‌پرده) برای کمبوهای متوالی */
export const COMBO_SCALE_SEMITONES: readonly number[] = [0, 2, 4, 7, 9, 12, 14, 16, 19, 24];

/** میزان کاهش صدای باس افکت‌ها هنگام پخش تلفظ انگلیسی (`Voice Sidechain Ducking`) */
export const VOICE_DUCK_DB = -11.0;
export const VOICE_DUCK_GAIN = 0.28;

/** تبدیل دسی‌بل به گین خطی (`10^(dB/20)`) طبق اسکیل `audio-design` */
export function dbToLinear(db: number): number {
  if (db <= -80) return 0;
  return Math.pow(10, db / 20);
}

/** محاسبهٔ ضریب فرکانس کمبو بر اساس تعداد پاسخ‌های درست متوالی (`streak >= 1`) */
export function calcComboPitchMultiplier(streak: number): number {
  const safeStreak = Math.max(1, Math.floor(streak));
  const idx = Math.min(safeStreak - 1, COMBO_SCALE_SEMITONES.length - 1);
  const semitones = COMBO_SCALE_SEMITONES[idx];
  return Math.pow(2, semitones / 12);
}

/** اعمال تغییرات تصادفی ظریف فرکانس (`±jitterRange`، پیش‌فرض `±2%`) برای حذف صدای رباتیک */
export function applyPitchJitter(
  freq: number,
  jitterRange = 0.02,
  rand01: number = Math.random(),
): number {
  const clampedRand = Math.max(0, Math.min(1, rand01));
  const offset = (clampedRand * 2 - 1) * jitterRange;
  return Math.max(20, freq * (1 + offset));
}

/** افکت‌هایی که در تکرار سریع نیاز به `Pitch Jitter` خودکار دارند */
export const JITTER_SOUNDS: ReadonlySet<GameSound> = new Set<GameSound>([
  "click",
  "tick",
  "hit",
  "shoot",
  "shootHeavy",
  "shootPump",
]);

/** دستور پخت هر افکت — نُت‌ها پشت‌سرهم ملودی می‌سازند */
export const RECIPES: Record<GameSound, readonly ToneSpec[]> = {
  correct: [
    { at: 0, freq: 523.25, dur: 0.09, type: "sine", gain: 0.16 },
    { at: 0.09, freq: 784.99, dur: 0.14, type: "sine", gain: 0.16 },
  ],
  wrong: [{ at: 0, freq: 220, to: 150, dur: 0.18, type: "square", gain: 0.08 }],
  click: [{ at: 0, freq: 660, dur: 0.04, type: "sine", gain: 0.07 }],
  record: [
    { at: 0, freq: 523.25, dur: 0.1, type: "triangle", gain: 0.15 },
    { at: 0.1, freq: 659.25, dur: 0.1, type: "triangle", gain: 0.15 },
    { at: 0.2, freq: 880, dur: 0.22, type: "triangle", gain: 0.17 },
  ],
  finish: [
    { at: 0, freq: 523.25, dur: 0.09, type: "sine", gain: 0.13 },
    { at: 0.09, freq: 587.33, dur: 0.09, type: "sine", gain: 0.13 },
    { at: 0.18, freq: 659.25, dur: 0.09, type: "sine", gain: 0.13 },
    { at: 0.27, freq: 783.99, dur: 0.2, type: "sine", gain: 0.15 },
  ],
  tick: [{ at: 0, freq: 1000, dur: 0.02, type: "sine", gain: 0.05 }],
  shoot: [{ at: 0, freq: 420, to: 80, dur: 0.1, type: "sawtooth", gain: 0.1 }],
  shootHeavy: [
    { at: 0, freq: 240, to: 46, dur: 0.16, type: "sawtooth", gain: 0.13 },
    { at: 0.01, freq: 90, to: 40, dur: 0.14, type: "square", gain: 0.08 },
  ],
  shootPump: [
    { at: 0, freq: 380, to: 70, dur: 0.09, type: "sawtooth", gain: 0.1 },
    { at: 0.07, freq: 320, to: 60, dur: 0.11, type: "sawtooth", gain: 0.09 },
  ],
  hit: [
    { at: 0, freq: 190, to: 62, dur: 0.09, type: "triangle", gain: 0.15 },
    { at: 0.012, freq: 880, to: 210, dur: 0.05, type: "sawtooth", gain: 0.045 },
  ],
  reload: [
    { at: 0, freq: 540, to: 330, dur: 0.06, type: "square", gain: 0.07 },
    { at: 0.16, freq: 660, to: 430, dur: 0.09, type: "square", gain: 0.09 },
    { at: 0.34, freq: 740, to: 520, dur: 0.05, type: "square", gain: 0.06 },
  ],
  golden: [
    { at: 0, freq: 880, dur: 0.08, type: "sine", gain: 0.13 },
    { at: 0.08, freq: 1174.66, dur: 0.08, type: "sine", gain: 0.13 },
    { at: 0.16, freq: 1567.98, dur: 0.22, type: "triangle", gain: 0.15 },
  ],
  wave: [
    { at: 0, freq: 261.63, dur: 0.12, type: "square", gain: 0.07 },
    { at: 0.13, freq: 392, dur: 0.26, type: "square", gain: 0.09 },
  ],
  win: [
    { at: 0, freq: 523.25, dur: 0.12, type: "triangle", gain: 0.15 },
    { at: 0.12, freq: 659.25, dur: 0.12, type: "triangle", gain: 0.15 },
    { at: 0.24, freq: 783.99, dur: 0.12, type: "triangle", gain: 0.15 },
    { at: 0.36, freq: 1046.5, dur: 0.3, type: "triangle", gain: 0.18 },
  ],
};
