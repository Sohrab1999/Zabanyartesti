/**
 * جایگزین سبک برای باندل wasm-threads کتابخانهٔ phonon-tts در محیط‌های بدون COOP/COEP.
 * از چرخهٔ بازگشتی workerHelpers.js در Turbopack جلوگیری می‌کند و phonon-tts را به‌طور خودکار
 * روی موتور تک‌نخی ./wasm/phonon_tts.js (که در همهٔ مرورگرها و iframe کار می‌کند) می‌اندازد.
 */
export default async function initUnsupportedThreadedWasm(): Promise<never> {
  throw new Error("phonon-tts threaded wasm disabled without crossOriginIsolated");
}

export async function initThreadPool(): Promise<never> {
  throw new Error("phonon-tts threaded wasm disabled without crossOriginIsolated");
}

export function start_cpu_pool(): number {
  return 1;
}
