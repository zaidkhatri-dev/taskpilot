import { describe, test, expect } from "bun:test";
import { getMagicLinkKey, getSessionKey } from "./redis.js";

describe("redis", () => {
  test("getMagicLinkKey", () => {
    const key = getMagicLinkKey("test@example.com");
    expect(key).toBe("link:test@example.com");
  });

  test("getSessionKey", () => {
    const key = getSessionKey("test-token");
    expect(key).toBe("session:test-token");
  });
});
