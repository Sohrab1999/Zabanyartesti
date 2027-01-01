/**
 * پارس ایمن JSON در کلاینت: در پاسخ‌های غیر-JSON یا بدنهٔ خالی به‌جای پرتاب SyntaxError، null برمی‌گرداند.
 */
export async function safeReadJson<T = Record<string, unknown>>(
  res: Response,
): Promise<T | null> {
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}
