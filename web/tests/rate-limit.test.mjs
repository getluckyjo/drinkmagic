import test from "node:test";
import assert from "node:assert/strict";
import { clientIp, LIMITS, MemoryWindow } from "../lib/rate-window.ts";

const h = (o) => ({ get: (n) => o[n] ?? null });

test("the client address is the first x-forwarded-for entry, then x-real-ip", () => {
  assert.equal(clientIp(h({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" })), "203.0.113.7");
  assert.equal(clientIp(h({ "x-real-ip": "198.51.100.2" })), "198.51.100.2");
  assert.equal(clientIp(h({})), "unknown");
});

test("the window allows max hits, blocks the next, and resets after the window", () => {
  const w = new MemoryWindow();
  const limit = { max: 3, windowSeconds: 60 };
  const t = 1_000_000;
  assert.deepEqual([1, 2, 3, 4].map((i) => w.hit("a", limit, t + i)), [true, true, true, false]);
  assert.equal(w.hit("b", limit, t + 5), true, "other visitors are counted separately");
  assert.equal(w.hit("a", limit, t + 60_001), true);
});

test("a person pledging to several campaigns stays well inside the limit", () => {
  assert.ok(LIMITS.pledge.max >= 10);
  assert.ok(LIMITS.apply.max >= 3);
});
