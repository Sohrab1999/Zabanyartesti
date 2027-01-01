import test from "node:test";
import assert from "node:assert/strict";
import { NextRequest, NextResponse } from "next/server";
import { enforceApiGuard, withApiGuard } from "./with-guard";

function makeReq(ip: string, headers?: Record<string, string>): NextRequest {
  return new NextRequest("http://localhost:3000/api/test", {
    method: "POST",
    headers: {
      "x-forwarded-for": ip,
      ...(headers ?? {}),
    },
  });
}

test("withApiGuard allows requests within rate limit and blocks with 429 on overflow", async () => {
  const guarded = withApiGuard(
    { key: "test:main-limit", limit: 2, windowMs: 60_000 },
    async () => NextResponse.json({ ok: true }),
  );

  const r1 = await guarded(makeReq("10.0.0.1"), undefined);
  assert.equal(r1.status, 200);

  const r2 = await guarded(makeReq("10.0.0.1"), undefined);
  assert.equal(r2.status, 200);

  const r3 = await guarded(makeReq("10.0.0.1"), undefined);
  assert.equal(r3.status, 429);
  assert.ok(Number(r3.headers.get("Retry-After")) >= 1);
});

test("enforceApiGuard enforces burst limit before minute quota is exhausted", () => {
  const rule = {
    key: "test:ai-burst",
    limit: 20,
    windowMs: 60_000,
    burst: { limit: 3, windowMs: 10_000 },
  };

  assert.equal(enforceApiGuard(makeReq("10.0.0.2"), rule), null);
  assert.equal(enforceApiGuard(makeReq("10.0.0.2"), rule), null);
  assert.equal(enforceApiGuard(makeReq("10.0.0.2"), rule), null);

  const blocked = enforceApiGuard(makeReq("10.0.0.2"), rule);
  assert.ok(blocked);
  assert.equal(blocked.status, 429);
});

test("enforceApiGuard rejects oversized payloads with 413 before parsing JSON", () => {
  const rule = {
    key: "test:body-cap",
    limit: 10,
    maxBodyBytes: 1024,
  };

  const blocked = enforceApiGuard(
    makeReq("10.0.0.3", { "content-length": "4096" }),
    rule,
  );
  assert.ok(blocked);
  assert.equal(blocked.status, 413);
});
