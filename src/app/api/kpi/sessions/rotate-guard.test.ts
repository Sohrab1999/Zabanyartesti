import test from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import {
  canRotateKpiLog,
  isLoopbackRequest,
  verifyRotateToken,
} from "./rotate-guard";

function makeRotateReq(headers?: Record<string, string>): NextRequest {
  return new NextRequest("http://localhost:3000/api/kpi/sessions?rotate=1", {
    method: "GET",
    headers,
  });
}

test("verifyRotateToken validates token in constant time and rejects invalid tokens", () => {
  const secret = "rotate-secret-token-2026";
  assert.equal(verifyRotateToken(secret, secret), true);
  assert.equal(verifyRotateToken(` ${secret} `, secret), true);
  assert.equal(verifyRotateToken("wrong-secret-token-2026", secret), false);
  assert.equal(verifyRotateToken("short", secret), false);
  assert.equal(verifyRotateToken("", secret), false);
});

test("canRotateKpiLog blocks external public IPs with 403 when no token is configured", () => {
  const publicReq = makeRotateReq({ "x-forwarded-for": "203.0.113.45" });
  assert.equal(isLoopbackRequest(publicReq), false);

  const res = canRotateKpiLog(publicReq, undefined);
  assert.equal(res.allowed, false);
  if (!res.allowed) {
    assert.equal(res.status, 403);
  }
});

test("canRotateKpiLog requires valid token when KPI_ROTATE_TOKEN is configured and enforces 5-min rate limit", () => {
  const secret = "kpi-rotate-secret-998877";
  const badReq = makeRotateReq({
    "x-forwarded-for": "198.51.100.10",
    "x-kpi-rotate-token": "wrong-token-value",
  });
  const badRes = canRotateKpiLog(badReq, secret);
  assert.equal(badRes.allowed, false);
  if (!badRes.allowed) {
    assert.equal(badRes.status, 403);
  }

  const goodHeaders = {
    "x-forwarded-for": "198.51.100.22",
    Authorization: `Bearer ${secret}`,
  };
  assert.equal(canRotateKpiLog(makeRotateReq(goodHeaders), secret).allowed, true);
  assert.equal(canRotateKpiLog(makeRotateReq(goodHeaders), secret).allowed, true);

  const third = canRotateKpiLog(makeRotateReq(goodHeaders), secret);
  assert.equal(third.allowed, false);
  if (!third.allowed) {
    assert.equal(third.status, 429);
    assert.ok((third.retryAfter ?? 0) >= 1);
  }
});
