import { describe, expect, test } from "bun:test";
import { generateRandomToken, hashToken } from "./crypto.js";

describe("crypto", () => {
  describe("generateRandomToken", () => {
    test("returns a 64-character hex string by default (32 bytes)", () => {
      const token = generateRandomToken();
      expect(token).toMatch(/^[0-9a-f]{64}$/);
    });

    test("respects custom byte length", () => {
      const token = generateRandomToken(16);
      expect(token).toMatch(/^[0-9a-f]{32}$/);
    });

    test("generates unique tokens across calls", () => {
      const first = generateRandomToken();
      const second = generateRandomToken();
      expect(first).not.toBe(second);
    });
  });

  describe("hashToken", () => {
    test("returns a deterministic 64-character SHA-256 hex digest", () => {
      const hash1 = hashToken("my-secret-token");
      const hash2 = hashToken("my-secret-token");
      expect(hash1).toMatch(/^[0-9a-f]{64}$/);
      expect(hash1).toBe(hash2);
    });

    test("produces different hashes for different inputs", () => {
      expect(hashToken("token-a")).not.toBe(hashToken("token-b"));
    });
  });
});
