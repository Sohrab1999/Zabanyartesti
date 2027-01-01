import { NextRequest, NextResponse } from "next/server";
import { consumeDailyQuotaWithInfo, peekDailyQuota, userKeyOf } from "./ai-guard";
import {
  AI_QUOTA_LIMIT_HEADER,
  AI_QUOTA_REMAINING_HEADER,
  type AiChatMessage,
  type AiPipelineConfig,
  type QuotaHeaderInfo,
  type ValidationResult,
  type ZaiClientLike,
  buildQuotaHeaders,
  extractJsonObject,
  parseAiJson,
  readPipelineCache,
  secondsToTehranMidnight,
  writePipelineCache,
} from "./ai-pipeline-helpers";
import { withApiGuard } from "./with-guard";

export {
  AI_QUOTA_LIMIT_HEADER,
  AI_QUOTA_REMAINING_HEADER,
  type AiChatMessage,
  type AiPipelineConfig,
  type ValidationResult,
  type ZaiClientLike,
  extractJsonObject,
  parseAiJson,
  secondsToTehranMidnight,
};

async function defaultZaiFactory(): Promise<ZaiClientLike> {
  const ZAI = (await import("z-ai-web-dev-sdk")).default;
  return (await ZAI.create()) as unknown as ZaiClientLike;
}

export async function executeAiJsonTask<TInput, TOutput>(
  req: NextRequest,
  config: AiPipelineConfig<TInput, TOutput>,
  clientFactory: () => Promise<ZaiClientLike> = defaultZaiFactory,
): Promise<NextResponse> {
  try {
    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch (err) {
      if (config.parseBodyError) return NextResponse.json({ error: config.parseBodyError }, { status: 400 });
      throw err;
    }

    const parsed = config.parseInput(rawBody);
    if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: parsed.status ?? 400 });
    const input = parsed.data;

    const { hit: cacheHit, cacheKey } = readPipelineCache(config, input);
    if (cacheHit !== null) {
      const cachedHeaders = config.quota
        ? buildQuotaHeaders(peekDailyQuota(userKeyOf(req, config.quota.scope), config.quota.limit))
        : undefined;
      return NextResponse.json(config.formatResponse(cacheHit, true), { headers: cachedHeaders });
    }

    let quotaInfo: QuotaHeaderInfo | null = null;
    if (config.quota) {
      const quotaRes = consumeDailyQuotaWithInfo(userKeyOf(req, config.quota.scope), config.quota.limit);
      quotaInfo = { remaining: quotaRes.remaining, limit: quotaRes.limit };
      if (!quotaRes.allowed) {
        const headers: Record<string, string> = buildQuotaHeaders(quotaInfo);
        if (config.quota.includeRetryAfter) headers["Retry-After"] = String(secondsToTehranMidnight());
        return NextResponse.json({ error: config.quota.error }, { status: 429, headers });
      }
    }
    const quotaHeaders = buildQuotaHeaders(quotaInfo);

    let output: TOutput | null = null;
    try {
      const zai = await clientFactory();
      if (config.runModel) {
        const modelRes = await config.runModel(zai, input);
        if (!modelRes.ok) {
          return NextResponse.json({ error: modelRes.error }, { status: modelRes.status ?? 502, headers: quotaHeaders });
        }
        output = modelRes.data;
      } else if (config.buildMessages && config.parseOutput) {
        const baseMessages = config.buildMessages(input);
        const maxAttempts = Math.max(1, config.retry?.maxAttempts ?? 1);
        const responseMimeType = config.responseMimeType ?? (config.responseSchema ? "application/json" : undefined);
        let rawHistory = "";
        for (let attempt = 0; attempt < maxAttempts && output === null; attempt++) {
          try {
            const messages: AiChatMessage[] =
              attempt === 0 || !config.retry?.nudgePrompt
                ? baseMessages
                : [
                    ...baseMessages,
                    ...(rawHistory ? [{ role: "assistant" as const, content: rawHistory.slice(0, 2000) }] : []),
                    { role: "user", content: config.retry.nudgePrompt },
                  ];
            const completion = await zai.chat.completions.create({
              messages,
              thinking: { type: "disabled" },
              ...(responseMimeType ? { responseMimeType } : {}),
              ...(config.responseSchema ? { responseSchema: config.responseSchema } : {}),
            });
            rawHistory = completion.choices?.[0]?.message?.content ?? "";
            output = await config.parseOutput(rawHistory, input);
          } catch (attemptErr) {
            if (attempt + 1 >= maxAttempts && !config.swallowModelError && !config.fallback) throw attemptErr;
          }
        }
      }
    } catch (modelErr) {
      if (!config.swallowModelError && !config.fallback) throw modelErr;
    }

    let usedFallback = false;
    if (output === null && config.fallback) {
      try {
        output = await config.fallback(input);
        if (output !== null) usedFallback = true;
      } catch {
        output = null;
      }
    }

    if (output === null) {
      return NextResponse.json(
        { error: config.emptyError.message },
        { status: config.emptyError.status ?? 502, headers: quotaHeaders },
      );
    }

    if (!usedFallback) {
      writePipelineCache(config, input, output, cacheKey);
    }

    const payload = config.formatResponse(output, false);
    if (usedFallback) {
      return NextResponse.json(
        { ...payload, fallback: true },
        { headers: { ...quotaHeaders, "X-AI-Fallback": "pedagogical-local" } },
      );
    }
    return NextResponse.json(payload, { headers: quotaHeaders });
  } catch (error) {
    console.error(`POST /api/${config.logLabel} error:`, error);
    return NextResponse.json({ error: config.serverError.message }, { status: config.serverError.status ?? 500 });
  }
}

export function createAiJsonRoute<TInput, TOutput>(config: AiPipelineConfig<TInput, TOutput>) {
  return withApiGuard(config.guard, (req: NextRequest) => executeAiJsonTask(req, config));
}
