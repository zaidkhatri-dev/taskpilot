import { describe, it, expect, mock, beforeEach } from "bun:test";
import { hashToken } from "@/utils/crypto/crypto.js";
import { getMagicLinkKey } from "@/utils/redis/redis.js";
import { serverConfig } from "@/config.js";
import { AppError } from "@/errors/app-error/app-error.js";

const mockGetHValue = mock();
const mockGetHValueByToken = mock();
const mockSetHValue = mock();
const mockDelKey = mock();
const mockGetUserByEmail = mock();
const mockCreateUser = mock();
const mockEmailAdd = mock();
const mockGetEmailQueue = mock(() => ({ add: mockEmailAdd }));

void void mock.module("./repository.js", () => ({
  getHValue: mockGetHValue,
  getHValueByToken: mockGetHValueByToken,
  setHValue: mockSetHValue,
  delKey: mockDelKey,
  getUserByEmail: mockGetUserByEmail,
  createUser: mockCreateUser,
}));

void void mock.module("@repo/email/queue", () => ({
  getEmailQueue: mockGetEmailQueue,
}));

const { generateMagicLinkService, verifyMagicLinkService } =
  await import("./services.js");

describe("auth services", () => {
  beforeEach(() => {
    mockGetHValue.mockReset();
    mockGetHValueByToken.mockReset();
    mockSetHValue.mockReset();
    mockDelKey.mockReset();
    mockGetUserByEmail.mockReset();
    mockCreateUser.mockReset();
    mockEmailAdd.mockReset();
    mockGetEmailQueue.mockClear();
  });

  describe("generateMagicLinkService", () => {
    it("stores payload with count 1 and enqueues email when no existing key", async () => {
      const email = "user@example.com";
      mockGetHValue.mockResolvedValue(null);
      mockSetHValue.mockResolvedValue(undefined);
      mockEmailAdd.mockResolvedValue(undefined);

      await generateMagicLinkService(email);

      const expectedKey = getMagicLinkKey(email);
      expect(mockGetHValue).toHaveBeenCalledWith(expectedKey);
      expect(mockSetHValue).toHaveBeenCalledWith(
        expectedKey,
        { token: expect.any(String), count: 1 },
        serverConfig.AUTH_TOKEN_EXPIRY_TIME,
      );
      expect(mockGetEmailQueue).toHaveBeenCalledWith({
        redisUrl: serverConfig.REDIS_URL,
        maxRetries: serverConfig.EMAIL_WORKER_MAX_RETRY,
        attemptDelay: serverConfig.EMAIL_WORKER_ATTEMPT_DELAY,
      });
      expect(mockEmailAdd).toHaveBeenCalledWith(
        "send-email",
        expect.objectContaining({
          from: serverConfig.SENDER_EMAIL,
          to: email,
          subject: `Your sign-in link for ${serverConfig.APP_NAME}`,
          html: expect.any(String),
        }),
      );
    });

    it("increments count when an existing magic link payload is found", async () => {
      const email = "user@example.com";
      mockGetHValue.mockResolvedValue({ token: "old-hash", count: "2" });
      mockSetHValue.mockResolvedValue(undefined);
      mockEmailAdd.mockResolvedValue(undefined);

      await generateMagicLinkService(email);

      expect(mockSetHValue).toHaveBeenCalledWith(
        getMagicLinkKey(email),
        { token: expect.any(String), count: 3 },
        serverConfig.AUTH_TOKEN_EXPIRY_TIME,
      );
    });
  });

  describe("verifyMagicLinkService", () => {
    it("throws 400 AppError when token is not found", async () => {
      mockGetHValueByToken.mockResolvedValue(null);

      await expect(verifyMagicLinkService("raw-token")).rejects.toMatchObject({
        message: "The link is invalid or has expired",
        statusCode: 400,
      });
      expect(mockDelKey).not.toHaveBeenCalled();
    });

    it("throws 400 AppError when stored token hash does not match", async () => {
      mockGetHValueByToken.mockResolvedValue({
        key: "magic:user@example.com",
        value: { token: "different-hash", count: 1 },
      });

      const err = await verifyMagicLinkService("raw-token").catch((e) => e);
      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(400);
      expect(err.message).toBe("The link is invalid or has expired");
      expect(mockDelKey).not.toHaveBeenCalled();
    });

    it("creates user and returns isOnboarded: false when user does not exist", async () => {
      const rawToken = "valid-raw-token";
      const hashedToken = hashToken(rawToken);
      mockGetHValueByToken.mockResolvedValue({
        key: "magic:new@example.com",
        value: { token: hashedToken, count: 1 },
      });
      mockGetUserByEmail.mockResolvedValue(null);
      mockCreateUser.mockResolvedValue({
        userId: "user-1",
        email: "new@example.com",
      });
      mockDelKey.mockResolvedValue(undefined);

      const result = await verifyMagicLinkService(rawToken);

      expect(mockGetUserByEmail).toHaveBeenCalledWith("new@example.com");
      expect(mockCreateUser).toHaveBeenCalledWith("new@example.com");
      expect(mockDelKey).toHaveBeenCalledWith("magic:new@example.com");
      expect(result).toEqual({
        userId: "user-1",
        email: "new@example.com",
        isOnboarded: false,
      });
    });

    it("returns isOnboarded: false when existing user has no profile fields", async () => {
      const rawToken = "valid-raw-token";
      const hashedToken = hashToken(rawToken);
      mockGetHValueByToken.mockResolvedValue({
        key: "magic:existing@example.com",
        value: { token: hashedToken, count: 1 },
      });
      mockGetUserByEmail.mockResolvedValue({
        userId: "user-2",
        email: "existing@example.com",
        avatarId: null,
        username: null,
        firstName: null,
        lastName: null,
      });
      mockDelKey.mockResolvedValue(undefined);

      const result = await verifyMagicLinkService(rawToken);

      expect(mockCreateUser).not.toHaveBeenCalled();
      expect(mockDelKey).toHaveBeenCalledWith("magic:existing@example.com");
      expect(result).toEqual({
        userId: "user-2",
        email: "existing@example.com",
        isOnboarded: false,
      });
    });

    it("returns isOnboarded: true when existing user has profile fields", async () => {
      const rawToken = "valid-raw-token";
      const hashedToken = hashToken(rawToken);
      mockGetHValueByToken.mockResolvedValue({
        key: "magic:onboarded@example.com",
        value: { token: hashedToken, count: 1 },
      });
      mockGetUserByEmail.mockResolvedValue({
        userId: "user-3",
        email: "onboarded@example.com",
        avatarId: null,
        username: "jdoe",
        firstName: "Jane",
        lastName: "Doe",
      });
      mockDelKey.mockResolvedValue(undefined);

      const result = await verifyMagicLinkService(rawToken);

      expect(mockCreateUser).not.toHaveBeenCalled();
      expect(mockDelKey).toHaveBeenCalledWith("magic:onboarded@example.com");
      expect(result).toEqual({
        userId: "user-3",
        email: "onboarded@example.com",
        isOnboarded: true,
      });
    });
  });
});
