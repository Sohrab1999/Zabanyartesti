import { NextRequest, NextResponse } from "next/server";
import { checkRate, rateLimited } from "./rate-limit";
import { logEvent, startRequestTimer } from "./logger";

export interface BurstLimitRule {
  limit: number;
  windowMs?: number;
}

export interface ApiGuardRule {
  key: string;
  limit: number;
  windowMs?: number;
  burst?: BurstLimitRule;
  maxBodyBytes?: number;
  logRoute?: string;
}

const DEFAULT_WINDOW_MS = 60_000;
const DEFAULT_BURST_WINDOW_MS = 10_000;

export function enforceApiGuard(
  req: NextRequest,
  rule: ApiGuardRule,
  requestId?: string,
): NextResponse | null {
  const routeName = rule.logRoute ?? rule.key.split(":")[0] ?? "api";

  if (typeof rule.maxBodyBytes === "number" && rule.maxBodyBytes > 0) {
    const rawLen = req.headers.get("content-length");
    const len = rawLen ? Number(rawLen) : 0;
    if (Number.isFinite(len) && len > rule.maxBodyBytes) {
      logEvent(routeName, "payload-too-large", { len, requestId });
      return NextResponse.json(
        { error: "حجم دادهٔ ارسالی بیش از حد مجاز است" },
        { status: 413, headers: requestId ? { "x-request-id": requestId } : undefined },
      );
    }
  }

  if (rule.burst) {
    const burstWindow = rule.burst.windowMs ?? DEFAULT_BURST_WINDOW_MS;
    const burstCheck = checkRate(
      req,
      `${rule.key}:burst`,
      rule.burst.limit,
      burstWindow,
    );
    if (!burstCheck.ok) {
      logEvent(routeName, "burst-rate-limited", { requestId });
      return rateLimited(burstCheck.retryAfter);
    }
  }

  const mainWindow = rule.windowMs ?? DEFAULT_WINDOW_MS;
  const mainCheck = checkRate(req, rule.key, rule.limit, mainWindow);
  if (!mainCheck.ok) {
    logEvent(routeName, "rate-limited", { requestId });
    return rateLimited(mainCheck.retryAfter);
  }

  return null;
}

export function withApiGuard<TCtx = unknown>(
  rule: ApiGuardRule,
  handler: (req: NextRequest, ctx: TCtx) => Promise<NextResponse> | NextResponse,
): (req: NextRequest, ctx: TCtx) => Promise<NextResponse> {
  const routeName = rule.logRoute ?? rule.key.split(":")[0] ?? "api";
  return async (req: NextRequest, ctx: TCtx): Promise<NextResponse> => {
    const timer = startRequestTimer(routeName, req.headers.get("x-request-id"));
    const blocked = enforceApiGuard(req, rule, timer.requestId);
    if (blocked) {
      blocked.headers.set("x-request-id", timer.requestId);
      blocked.headers.set("x-response-time-ms", String(timer.elapsedMs()));
      return blocked;
    }
    const res = await handler(req, ctx);
    res.headers.set("x-request-id", timer.requestId);
    res.headers.set("x-response-time-ms", String(timer.elapsedMs()));
    return res;
  };
}
