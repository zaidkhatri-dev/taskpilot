import { beforeEach, describe, expect, mock, test } from "bun:test";
import { serverConfig } from "@/config.js";
import { AppError } from "@/errors/app-error/app-error.js";
import {
  createMockNext,
  createMockReq,
  createMockRes,
} from "@/middlewares/test-utils.js";


const mockGetHValue = mock(async () => ({}) as Record<string, string>);

void mock.module("@modules/auth/repository.js", () => ({
  getHValue: mockGetHValue,
}));

const { emailRateLimiter } = await import("./email-rate-limiter.js");

describe("emailRateLimiter", () => {
  const res = createMockRes();

  beforeEach(() => {
    mockGetHValue.mockReset();
  });

  test("calls next() when no rate-limit record exists", async () => {
    mockGetHValue.mockResolvedValueOnce({});
    const req = createMockReq({ body: { email: "user@example.com" } });
    const next = createMockNext();

    await emailRateLimiter(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith();
  });

  test("calls next() when count is below RATE_LIMIT_PER_EMAIL", async () => {
    mockGetHValue.mockResolvedValueOnce({
      count: String(serverConfig.RATE_LIMIT_PER_EMAIL - 1),
    });
    const req = createMockReq({ body: { email: "user@example.com" } });
    const next = createMockNext();

    await emailRateLimiter(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith();
  });

  test("forwards 400 AppError when count reaches RATE_LIMIT_PER_EMAIL", async () => {
    mockGetHValue.mockResolvedValueOnce({
      count: String(serverConfig.RATE_LIMIT_PER_EMAIL),
    });
    const req = createMockReq({ body: { email: "user@example.com" } });
    const next = createMockNext();

    await emailRateLimiter(req, res, next);

    const err = next.mock.calls[0]?.[0] as AppError;
    expect(err).toBeInstanceOf(AppError);
    expect(err.statusCode).toBe(400);
  });
});
