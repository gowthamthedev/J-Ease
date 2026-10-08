import { describe, expect, it } from "vitest";
import { AVATAR_MAX_BYTES, checkImage, sniffImageType } from "@/lib/images";
import { RESET_TTL_MS, checkReset, hashResetToken, newResetToken } from "@/lib/passwordReset";
import { resetSchema } from "@/lib/validators";

const bytes = (...b: number[]) => new Uint8Array(b);
const WEBP = bytes(0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50, 1, 2);
const JPEG = bytes(0xff, 0xd8, 0xff, 0xe0, 1, 2);
const PNG = bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1);

describe("image uploads", () => {
  it("recognises real image formats by their bytes", () => {
    expect(sniffImageType(WEBP)).toBe("image/webp");
    expect(sniffImageType(JPEG)).toBe("image/jpeg");
    expect(sniffImageType(PNG)).toBe("image/png");
  });

  it("rejects non-images even if they claim to be one", () => {
    expect(sniffImageType(new TextEncoder().encode("<svg onload=alert(1)>"))).toBeNull();
    expect(sniffImageType(new TextEncoder().encode("<html><script>"))).toBeNull();
    expect(sniffImageType(bytes(0x47, 0x49, 0x46, 0x38))).toBeNull(); // GIF
    expect(checkImage(new TextEncoder().encode("hello"), AVATAR_MAX_BYTES)).toEqual({ ok: false, error: "Use a JPEG, PNG or WebP photo." });
  });

  it("enforces size limits and empty files", () => {
    expect(checkImage(new Uint8Array(0), AVATAR_MAX_BYTES).ok).toBe(false);
    const big = new Uint8Array(AVATAR_MAX_BYTES + 1);
    big.set(JPEG);
    expect(checkImage(big, AVATAR_MAX_BYTES).ok).toBe(false);
    expect(checkImage(JPEG, AVATAR_MAX_BYTES)).toMatchObject({ ok: true, type: "image/jpeg" });
  });
});

describe("password reset tokens", () => {
  it("are random, long, and stored only as a hash", () => {
    const a = newResetToken(0);
    const b = newResetToken(0);
    expect(a.token).not.toBe(b.token);
    expect(a.token.length).toBeGreaterThanOrEqual(40);
    expect(a.tokenHash).toBe(hashResetToken(a.token));
    expect(a.tokenHash).not.toContain(a.token);
    expect(a.expiresAt.getTime()).toBe(RESET_TTL_MS);
  });

  it("can be used once, before expiry", () => {
    const now = 1_000_000;
    const live = { usedAt: null, expiresAt: new Date(now + 1000) };
    expect(checkReset(live, now)).toBe("ok");
    expect(checkReset({ ...live, usedAt: new Date(now) }, now)).toBe("used");
    expect(checkReset({ usedAt: null, expiresAt: new Date(now) }, now)).toBe("expired");
    expect(checkReset(null, now)).toBe("unknown");
  });

  it("require matching, long-enough passwords", () => {
    const token = "x".repeat(43);
    expect(resetSchema.safeParse({ token, password: "secret1", confirm: "secret1" }).success).toBe(true);
    expect(resetSchema.safeParse({ token, password: "secret1", confirm: "secret2" }).success).toBe(false);
    expect(resetSchema.safeParse({ token, password: "123", confirm: "123" }).success).toBe(false);
  });
});
