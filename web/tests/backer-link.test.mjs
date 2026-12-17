import { test } from "node:test";
import assert from "node:assert/strict";
import { signBackerLink, verifyBackerLink } from "../lib/backer-link.ts";

const id = "3f2b8c1a-9d4e-4f6a-8b7c-1e2d3c4b5a69";
const key = "test-key";

test("a signed link verifies back to the backer", () => {
  const token = signBackerLink(id, key);
  assert.match(token, /^[0-9a-f]{32}\.[A-Za-z0-9_-]{32}$/);
  assert.equal(verifyBackerLink(token, key), id);
  assert.equal(verifyBackerLink(` ${token}\n`, key), id, "whitespace from email clients is ignored");
});

test("the same backer always gets the same link", () => {
  assert.equal(signBackerLink(id, key), signBackerLink(id.toUpperCase(), key));
});

test("a link signed with another key is refused", () => {
  assert.equal(verifyBackerLink(signBackerLink(id, "other-key"), key), null);
});

test("swapping in another backer's id is refused", () => {
  const [, sig] = signBackerLink(id, key).split(".");
  const other = "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee".replaceAll("-", "");
  assert.equal(verifyBackerLink(`${other}.${sig}`, key), null);
});

test("a changed signature is refused", () => {
  const token = signBackerLink(id, key);
  const flipped = token.slice(0, -1) + (token.endsWith("A") ? "B" : "A");
  assert.equal(verifyBackerLink(flipped, key), null);
});

test("malformed tokens and an empty key are refused", () => {
  for (const t of ["", "abc", `${id}.x`, signBackerLink(id, key) + "x", "../etc/passwd"]) {
    assert.equal(verifyBackerLink(t, key), null, t);
  }
  assert.equal(verifyBackerLink(signBackerLink(id, key), ""), null);
  assert.throws(() => signBackerLink("not-a-uuid", key));
  assert.throws(() => signBackerLink(id, ""));
});
