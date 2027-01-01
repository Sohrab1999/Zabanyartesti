import { normalizeExampleKey } from "@/lib/dictionary/bilingual-corpus";
import { EXAMPLE_VAULT_SHARD_01 } from "./shard-01";
import { EXAMPLE_VAULT_SHARD_02 } from "./shard-02";
import { EXAMPLE_VAULT_SHARD_03 } from "./shard-03";
import { EXAMPLE_VAULT_SHARD_04 } from "./shard-04";
import { EXAMPLE_VAULT_SHARD_05 } from "./shard-05";
import { EXAMPLE_VAULT_SHARD_06 } from "./shard-06";
import { EXAMPLE_VAULT_SHARD_07 } from "./shard-07";

/** فهرست همهٔ شاردهای خزانهٔ آفلاین ترجمهٔ مثال‌ها (پوشش ۱۰۰٪ مثال‌های ۱۱ کتاب) */
export const EXAMPLE_VAULT_SHARDS: ReadonlyArray<Record<string, string>> = [
  EXAMPLE_VAULT_SHARD_01,
  EXAMPLE_VAULT_SHARD_02,
  EXAMPLE_VAULT_SHARD_03,
  EXAMPLE_VAULT_SHARD_04,
  EXAMPLE_VAULT_SHARD_05,
  EXAMPLE_VAULT_SHARD_06,
  EXAMPLE_VAULT_SHARD_07,
];

let vaultMap: Map<string, string> | null = null;

function getVaultMap(): Map<string, string> {
  if (vaultMap) return vaultMap;
  const map = new Map<string, string>();
  for (const shard of EXAMPLE_VAULT_SHARDS) {
    for (const [key, fa] of Object.entries(shard)) {
      if (key && fa) map.set(key, fa);
    }
  }
  vaultMap = map;
  return map;
}

/** بازیابی آنی (O(1)) ترجمهٔ فارسی روان یک جملهٔ مثال انگلیسی از خزانهٔ آفلاین */
export function resolveExampleTranslationFa(en: string | undefined | null): string | undefined {
  if (!en) return undefined;
  const key = normalizeExampleKey(en);
  if (!key) return undefined;
  return getVaultMap().get(key);
}

/** تعداد کل جمله‌های یکتای ترجمه‌شده در خزانهٔ آفلاین */
export function getExampleVaultSize(): number {
  return getVaultMap().size;
}
