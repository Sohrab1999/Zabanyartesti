import { NextRequest, NextResponse } from "next/server";
import { BOOKS, loadBookData } from "@/data/books/registry";
import type { BookId } from "@/data/books/types";
import {
  buildBookSearchIndex,
  executeBookSearch,
  rankSearchMatchScore,
  type BookIndex,
  type SearchHit,
} from "@/lib/search-index";
import { checkRate, rateLimited } from "../_lib/rate-limit";
import { logEvent } from "../_lib/logger";

export const dynamic = "force-dynamic";
export const MAX_SEARCH_QUERY_LEN = 80;

export { rankSearchMatchScore, type SearchHit };

const VALID_BOOK_IDS = new Set<BookId>(BOOKS.map((b) => b.id));
let indexCache: Map<BookId, BookIndex | null> | null = null;

export function resetSearchIndexCache(): void {
  indexCache = null;
}

async function getIndex(): Promise<Map<BookId, BookIndex | null>> {
  if (indexCache) return indexCache;
  const entries = await Promise.all(
    BOOKS.map(async (b) => {
      const data = await loadBookData(b.id);
      return [b.id, data ? buildBookSearchIndex(data) : null] as const;
    }),
  );
  indexCache = new Map(entries);
  return indexCache;
}

export async function GET(req: NextRequest) {
  const rl = checkRate(req, "search:get", 90, 60_000);
  if (!rl.ok) {
    logEvent("search", "rate-limited");
    return rateLimited(rl.retryAfter);
  }
  try {
    const { searchParams } = new URL(req.url);
    const q = (searchParams.get("q") ?? "")
      .trim()
      .replace(/\s+/g, " ")
      .slice(0, MAX_SEARCH_QUERY_LEN);

    const rawBook = (searchParams.get("book") ?? "").trim() as BookId;
    const bookFilter = rawBook && VALID_BOOK_IDS.has(rawBook) ? rawBook : null;

    if (q.length < 2) {
      return NextResponse.json({ query: q, books: [], total: 0 });
    }

    const index = await getIndex();
    const { books, total } = executeBookSearch(BOOKS, index, q, bookFilter);
    return NextResponse.json({ query: q, books, total });
  } catch (e) {
    console.error("GET /api/search error:", e);
    return NextResponse.json({ error: "خطا در جست‌وجو" }, { status: 500 });
  }
}
