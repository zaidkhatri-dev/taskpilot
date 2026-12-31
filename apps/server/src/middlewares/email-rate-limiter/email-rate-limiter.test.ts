import { beforeEach, describe, expect, mock, test } from "bun:test";
import {
  createMockContext,
  expectNextAppError,
  expectNextCalled,
} from "@/utils/test/middleware-test-utils.js";

const getHValue = mock();
void mock.module("@modules/auth/repository.js", () => ({
  getHValue,
  getHValueByToken: mock(),
  setHValue: mock(),
  setKeyValue: mock(),
  getDelKeyAndValue: mock(),
  delKey: mock(),
  getUserByEmail: mock(),
  createUser: mock(),
}));

const { emailRateLimiter } = await import("./email-rate-limiter.js");
const { serverConfig } = await import("@/config.js");

// ---------- helpers & fixtures ----------

const run = async () => {
  const { req, res, next } = createMockContext({
    body: { email: "a@test.dev" },
  });
  await emailRateLimiter(req, res, next);
  return next;
};

// ---------- tests ----------

describe("emailRateLimiter", () => {
  beforeEach(() => {
    getHValue.mockReset();
  });

  test("allows a first request (no record)", async () => {
    getHValue.mockResolvedValue({});

    const next = await run();

    expectNextCalled(next);
  });

  test("allows requests under the limit", async () => {
    getHValue.mockResolvedValue({
      count: String(serverConfig.RATE_LIMIT_PER_EMAIL - 1),
    });

    const next = await run();

    expectNextCalled(next);
  });

  test("blocks at the limit, calling next exactly once with an error", async () => {
    getHValue.mockResolvedValue({
      count: String(serverConfig.RATE_LIMIT_PER_EMAIL),
    });

    const next = await run();

    expectNextAppError(next);
  });

  test("forwards Redis failures as errors", async () => {
    getHValue.mockRejectedValue(new Error("redis down"));

    const next = await run();

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0]?.[0]).toBeInstanceOf(Error);
  });
});
