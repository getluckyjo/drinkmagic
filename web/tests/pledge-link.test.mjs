import test from "node:test";
import assert from "node:assert/strict";
import { pledgeLinkState } from "../lib/pledge-link.ts";

const now = Date.parse("2026-12-14T12:00:00Z");
const past = "2026-12-01T00:00:00Z";
const future = "2026-12-20T00:00:00Z";

test("no pledge, or a cancelled one, is an invalid link", () => {
  assert.equal(pledgeLinkState(null, now), "invalid");
  assert.equal(pledgeLinkState({ confirmed_at: past, cancelled_at: past, confirm_token_expires_at: future }, now), "invalid");
});

test("an already-confirmed pledge stays confirmed after its link expires", () => {
  assert.equal(pledgeLinkState({ confirmed_at: past, cancelled_at: null, confirm_token_expires_at: past }, now), "confirmed");
});

test("an unconfirmed pledge with an old link is expired", () => {
  assert.equal(pledgeLinkState({ confirmed_at: null, cancelled_at: null, confirm_token_expires_at: past }, now), "expired");
  assert.equal(pledgeLinkState({ confirmed_at: null, cancelled_at: null, confirm_token_expires_at: null }, now), "expired");
});

test("an unconfirmed pledge with a live link can be confirmed", () => {
  assert.equal(pledgeLinkState({ confirmed_at: null, cancelled_at: null, confirm_token_expires_at: future }, now), "pending");
});
