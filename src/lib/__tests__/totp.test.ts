import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  base32Decode,
  base32Encode,
  buildTotpUri,
  generateTotpSecret,
  generateTotpToken,
  verifyTotpToken,
} from "../totp";

describe("totp (RFC 6238)", () => {
  it("round-trips Base32 encoding and decoding cleanly", () => {
    const original = Buffer.from("CivicCareCirebon2026", "utf8");
    const encoded = base32Encode(original);
    const decoded = base32Decode(encoded);
    assert.equal(decoded.toString("utf8"), "CivicCareCirebon2026");
  });

  it("generates and verifies 6-digit TOTP tokens within ±1 step window", () => {
    const secret = generateTotpSecret();
    const now = 1_764_000_000_000;
    const tokenNow = generateTotpToken(secret, now);
    const tokenPrev = generateTotpToken(secret, now - 30_000);
    const tokenFar = generateTotpToken(secret, now - 180_000);

    assert.match(tokenNow, /^\d{6}$/);
    assert.equal(verifyTotpToken(secret, tokenNow, now), true);
    assert.equal(verifyTotpToken(secret, tokenPrev, now), true);
    assert.equal(verifyTotpToken(secret, tokenFar, now), false);
    assert.equal(verifyTotpToken(secret, "abcdef", now), false);
  });

  it("builds a valid otpauth URI", () => {
    const uri = buildTotpUri({
      email: "admin@civiccare.id",
      secret: "JBSWY3DPEHPK3PXP",
    });
    assert.ok(uri.startsWith("otpauth://totp/"));
    assert.ok(uri.includes("secret=JBSWY3DPEHPK3PXP"));
    assert.ok(uri.includes("digits=6"));
  });
});
