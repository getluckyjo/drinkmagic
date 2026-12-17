import { createHmac, timingSafeEqual } from "node:crypto";

// The token in a backer's email links (email preferences, one-click unsubscribe). It names
// the backer and proves LOBY made it: the backer's id, a dot, and an HMAC of the id. Nothing
// is stored, so every email can carry a working link and old emails' links keep working.
// Changing the key retires every link at once.

const PURPOSE = "loby:email-preferences:v1";
const MAC_CHARS = 32; // base64url, so 192 bits
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const TOKEN = /^([0-9a-f]{32})\.([A-Za-z0-9_-]{32})$/;

function mac(backerId: string, key: string): string {
  return createHmac("sha256", key).update(`${PURPOSE}:${backerId}`).digest("base64url").slice(0, MAC_CHARS);
}

export function signBackerLink(backerId: string, key: string): string {
  const id = backerId.toLowerCase();
  if (!UUID.test(id)) throw new Error("Not a backer id");
  if (!key) throw new Error("No key to sign email links with");
  return `${id.replaceAll("-", "")}.${mac(id, key)}`;
}

/** The backer's id if the token is genuine, otherwise null. */
export function verifyBackerLink(token: string, key: string): string | null {
  const m = TOKEN.exec(token.trim());
  if (!m || !key) return null;
  const h = m[1];
  const id = `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
  const given = Buffer.from(m[2]);
  const expected = Buffer.from(mac(id, key));
  return given.length === expected.length && timingSafeEqual(given, expected) ? id : null;
}
