import { beforeEach, expect, mock, test } from "bun:test";
import type { NextFunction, Request, Response } from "express";

const getHValue = mock();
mock.module("@modules/auth/repository.js", () => ({ getHValue }));
mock.module("@/utils/redis/redis.js", () => ({
  getMagicLinkKey: (email: string) => `magic:${email}`,
}));

const { emailRateLimiter } = await import("./email-rate-limiter.js"); // your file name
const { serverConfig } = await import("@/config.js");
const { AppError } = await import("@/errors/app-error/app-error.js");

const run = async () => {
  const next = mock();
  await emailRateLimiter(
    { body: { email: "a@test.dev" } } as Request,
    {} as Response,
    next as NextFunction,
  );
  return next;
};

beforeEach(() => getHValue.mockReset());

test("allows a first request (no record)", async () => {
  getHValue.mockResolvedValue({});
  const next = await run();
  expect(next).toHaveBeenCalledTimes(1);
  expect(next).toHaveBeenCalledWith();
});

test("allows requests under the limit", async () => {
  getHValue.mockResolvedValue({
    count: String(serverConfig.RATE_LIMIT_PER_EMAIL - 1),
  });
  const next = await run();
  expect(next).toHaveBeenCalledWith();
});

test("blocks at the limit, calling next exactly once with an error", async () => {
  getHValue.mockResolvedValue({
    count: String(serverConfig.RATE_LIMIT_PER_EMAIL),
  });
  const next = await run();
  expect(next).toHaveBeenCalledTimes(1);
  expect(next.mock.calls[0]![0]).toBeInstanceOf(AppError);
});

test("forwards Redis failures as errors", async () => {
  getHValue.mockRejectedValue(new Error("redis down"));
  const next = await run();
  expect(next).toHaveBeenCalledTimes(1);
  expect(next.mock.calls[0]![0]).toBeInstanceOf(Error);
});
