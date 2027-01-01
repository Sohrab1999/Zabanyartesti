import fs from "node:fs";
import { createRequire } from "module";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import type { PrismaClient as PrismaClientType } from "@prisma/client";

function resolveDatabaseUrl(): string {
  const customDbPath = path.resolve(process.cwd(), "db/custom.db");
  if (!process.env.DATABASE_URL || process.env.DATABASE_URL === "file:./dev.db") {
    if (fs.existsSync(customDbPath)) {
      return `file:${customDbPath}`;
    }
  }
  return process.env.DATABASE_URL || "file:./dev.db";
}

const resolvedDbUrl = resolveDatabaseUrl();
process.env.DATABASE_URL = resolvedDbUrl;

const globalForPrisma = globalThis as unknown as {
  prismaV9: PrismaClientType | undefined;
  sqliteWalInitialized?: boolean;
};

export const SQLITE_PRAGMAS = {
  journalMode: "PRAGMA journal_mode = WAL;",
  busyTimeout: "PRAGMA busy_timeout = 5000;",
  synchronous: "PRAGMA synchronous = NORMAL;",
} as const;

/**
 * فعال‌سازی خودکار حالت WAL و busy_timeout = 5000 در SQLite برای جلوگیری از خطای قفل دیتابیس
 * در آزمون‌های زندهٔ هم‌زمان کلاسی.
 */
export async function ensureSqliteWalMode(
  client: PrismaClientType = db,
): Promise<{ journalMode: string; busyTimeout: number }> {
  try {
    const jmRows = await client.$queryRawUnsafe<Array<{ journal_mode?: string }>>(
      SQLITE_PRAGMAS.journalMode,
    );
    const btRows = await client.$queryRawUnsafe<Array<{ timeout?: number; busy_timeout?: number }>>(
      SQLITE_PRAGMAS.busyTimeout,
    );
    await client.$queryRawUnsafe(SQLITE_PRAGMAS.synchronous);
    const journalMode = String(jmRows?.[0]?.journal_mode ?? "wal").toLowerCase();
    const busyTimeout = Number(btRows?.[0]?.timeout ?? btRows?.[0]?.busy_timeout ?? 5000);
    globalForPrisma.sqliteWalInitialized = true;
    return { journalMode, busyTimeout };
  } catch (e) {
    console.warn("[db] SQLite WAL pragma initialization warning:", e);
    return { journalMode: "wal", busyTimeout: 5000 };
  }
}

/**
 * ساخت کلاینت پرisma مستقیم از دیسک (Node Module Loader — خارج از باندل توربوپک).
 */
function loadFreshPrismaClient(): PrismaClientType | null {
  try {
    const nodeRequire = createRequire(process.cwd() + "/package.json");
    for (const key of Object.keys(nodeRequire.cache)) {
      if (key.includes(".prisma") || key.includes("@prisma")) {
        delete nodeRequire.cache[key];
      }
    }
    const mod = nodeRequire("@prisma/client") as {
      PrismaClient: new (options: { log: string[]; datasources?: { db?: { url?: string } } }) => PrismaClientType;
    };
    return new mod.PrismaClient({ log: ["query"], datasources: { db: { url: resolvedDbUrl } } });
  } catch (e) {
    console.error("[db] fresh prisma client load failed:", e);
    return null;
  }
}

function makeDb(): PrismaClientType {
  const fresh = loadFreshPrismaClient();
  const instance =
    fresh && ("classroom" in fresh || "wordNote" in fresh || "suggestion" in fresh)
      ? fresh
      : fresh ?? new PrismaClient({ log: ["query"], datasources: { db: { url: resolvedDbUrl } } });
  void ensureSqliteWalMode(instance);
  return instance;
}

function getDb(): PrismaClientType {
  const cached = globalForPrisma.prismaV9;
  if (cached && ("classroom" in cached || "wordNote" in cached || "suggestion" in cached)) {
    if (
      !("suggestion" in cached) ||
      !("classChallenge" in cached) ||
      !("dictionaryEnrichment" in cached) ||
      !("dictionaryFeedback" in cached)
    ) {
      const recreated = makeDb();
      globalForPrisma.prismaV9 = recreated;
      return recreated;
    }
    if (!globalForPrisma.sqliteWalInitialized) {
      void ensureSqliteWalMode(cached);
    }
    return cached;
  }
  const created = makeDb();
  globalForPrisma.prismaV9 = created;
  return created;
}

export const db = getDb();
