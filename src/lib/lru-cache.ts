/**
 * کش سبک با سقف LRU و لودر مقاوم در برابر خطا (فاز ۱-۲).
 * از رشد نامحدود حافظه و سمی شدن دائمی کش پس از خطای گذرای شبکه جلوگیری می‌کند.
 */

export const DEFAULT_LOOKUP_LRU_CAP = 150;

export class LruCache<K, V> {
  private readonly store = new Map<K, V>();
  readonly maxSize: number;

  constructor(maxSize = DEFAULT_LOOKUP_LRU_CAP) {
    this.maxSize = Math.max(1, maxSize);
  }

  get size(): number {
    return this.store.size;
  }

  has(key: K): boolean {
    return this.store.has(key);
  }

  get(key: K): V | undefined {
    const val = this.store.get(key);
    if (val === undefined) return undefined;
    this.store.delete(key);
    this.store.set(key, val);
    return val;
  }

  set(key: K, value: V): void {
    if (this.store.has(key)) {
      this.store.delete(key);
    } else if (this.store.size >= this.maxSize) {
      const oldest = this.store.keys().next().value;
      if (oldest !== undefined) this.store.delete(oldest);
    }
    this.store.set(key, value);
  }

  delete(key: K): boolean {
    return this.store.delete(key);
  }

  clear(): void {
    this.store.clear();
  }
}

/**
 * لودر آسنکرون مقاوم در برابر خطا:
 * در صورت خطا یا بازگشت `null`، کلید از `pending` حذف می‌شود تا تلاش مجدد (Retry) واقعاً اجرا شود.
 */
export function createResilientLoader<K, V>(
  fetcher: (key: K) => Promise<V | null>,
  cache = new Map<K, V>(),
) {
  const pending = new Map<K, Promise<V | null>>();

  function load(key: K): Promise<V | null> {
    const cached = cache.get(key);
    if (cached !== undefined) return Promise.resolve(cached);

    const inflight = pending.get(key);
    if (inflight) return inflight;

    const promise = Promise.resolve()
      .then(() => fetcher(key))
      .then((value) => {
        pending.delete(key);
        if (value !== null && value !== undefined) {
          cache.set(key, value);
          return value;
        }
        return null;
      })
      .catch(() => {
        pending.delete(key);
        return null;
      });

    pending.set(key, promise);
    return promise;
  }

  return {
    cache,
    load,
    loadedCount: () => cache.size,
    evict: (key: K) => {
      cache.delete(key);
      pending.delete(key);
    },
    clear: () => {
      cache.clear();
      pending.clear();
    },
  };
}
