import { describe, test, expect, mock, beforeEach } from "bun:test";
import { hashToken } from "@/utils/crypto/crypto.js";
import { getMagicLinkKey } from "@/utils/redis/redis.js";
import { serverConfig } from "@/config.js";
import {
  createMockEmailQueue,
  expectAppError,
  expectEmailQueued,
  resetMocks,
  resolves,
} from "@/utils/test/services-test-utils.js";

const mockGetHValue = mock();
const mockGetHValueByToken = mock();
const mockSetHValue = mock();
const mockDelKey = mock();
const mockGetUserByEmail = mock();
const mockCreateUser = mock();
const emailQueue = createMockEmailQueue();

const allMocks = [
  mockGetHValue,
  mockGetHValueByToken,
  mockSetHValue,
  mockDelKey,
  mockGetUserByEmail,
  mockCreateUser,
];

void mock.module("./repository.js", () => ({
  getHValue: mockGetHValue,
  getHValueByToken: mockGetHValueByToken,
  setHValue: mockSetHValue,
  delKey: mockDelKey,
  getUserByEmail: mockGetUserByEmail,
  createUser: mockCreateUser,
}));

void mock.module("@repo/email/queue", () => ({
  getEmailQueue: emailQueue.mockGetEmailQueue,
}));

const { generateMagicLinkService, verifyMagicLinkService } =
  await import("./services.js");

// ---------- helpers & fixtures ----------

const EMAIL = "user@example.com";
const RAW_TOKEN = "valid-raw-token";
const HASHED_TOKEN = hashToken(RAW_TOKEN);
const INVALID_LINK_MSG = "The link is invalid or has expired";

const makeMagicLinkEntry = (
  email: string,
  token = HASHED_TOKEN,
  count: number | string = 1,
) => ({
  key: getMagicLinkKey(email),
  value: { token, count },
});

const makeUser = (overrides: Record<string, unknown> = {}) => ({
  userId: "user-2",
  email: "existing@example.com",
  avatarId: null,
  username: null,
  firstName: null,
  lastName: null,
  ...overrides,
});

// ---------- tests ----------

describe("auth services", () => {
  beforeEach(() => {
    resetMocks(...allMocks);
    emailQueue.reset();
  });

  describe("generateMagicLinkService", () => {
    test("stores payload with count 1 and enqueues email when no existing key", async () => {
      resolves(mockGetHValue, {});
      resolves(mockSetHValue, undefined);
      resolves(emailQueue.mockEmailAdd, undefined);

      await generateMagicLinkService(EMAIL);

      const expectedKey = getMagicLinkKey(EMAIL);
      expect(mockGetHValue).toHaveBeenCalledWith(expectedKey);
      expect(mockSetHValue).toHaveBeenCalledWith(
        expectedKey,
        { token: expect.any(String), count: 1 },
        serverConfig.AUTH_TOKEN_EXPIRY_TIME,
      );
      expectEmailQueued(emailQueue.mockGetEmailQueue, emailQueue.mockEmailAdd, {
        to: EMAIL,
        subject: `Your sign-in link for ${serverConfig.APP_NAME}`,
      });
    });

    test("increments count when an existing magic link payload is found", async () => {
      resolves(mockGetHValue, { token: "old-hash", count: "2" });
      resolves(mockSetHValue, undefined);
      resolves(emailQueue.mockEmailAdd, undefined);

      await generateMagicLinkService(EMAIL);

      expect(mockSetHValue).toHaveBeenCalledWith(
        getMagicLinkKey(EMAIL),
        { token: expect.any(String), count: 3 },
        serverConfig.AUTH_TOKEN_EXPIRY_TIME,
      );
    });
  });

  describe("verifyMagicLinkService", () => {
    test("throws 400 AppError when token is not found", async () => {
      resolves(mockGetHValueByToken, null);

      await expectAppError(
        () => verifyMagicLinkService("raw-token"),
        400,
        INVALID_LINK_MSG,
      );
      expect(mockDelKey).not.toHaveBeenCalled();
    });

    test("throws 400 AppError when stored token hash does not match", async () => {
      resolves(
        mockGetHValueByToken,
        makeMagicLinkEntry(EMAIL, "different-hash"),
      );

      await expectAppError(
        () => verifyMagicLinkService("raw-token"),
        400,
        INVALID_LINK_MSG,
      );
      expect(mockDelKey).not.toHaveBeenCalled();
    });

    test("creates user and returns isOnboarded: false when user does not exist", async () => {
      const email = "new@example.com";
      resolves(mockGetHValueByToken, makeMagicLinkEntry(email));
      resolves(mockGetUserByEmail, undefined);
      resolves(mockCreateUser, { userId: "user-1", email });
      resolves(mockDelKey, undefined);

      const result = await verifyMagicLinkService(RAW_TOKEN);

      expect(mockGetUserByEmail).toHaveBeenCalledWith(email);
      expect(mockCreateUser).toHaveBeenCalledWith(email);
      expect(mockDelKey).toHaveBeenCalledWith(getMagicLinkKey(email));
      expect(result).toEqual({
        userId: "user-1",
        email,
        isOnboarded: false,
      });
    });

    test("returns isOnboarded: false when existing user has no profile fields", async () => {
      const email = "existing@example.com";
      resolves(mockGetHValueByToken, makeMagicLinkEntry(email));
      resolves(mockGetUserByEmail, makeUser({ email }));
      resolves(mockDelKey, undefined);

      const result = await verifyMagicLinkService(RAW_TOKEN);

      expect(mockCreateUser).not.toHaveBeenCalled();
      expect(mockDelKey).toHaveBeenCalledWith(getMagicLinkKey(email));
      expect(result).toEqual({
        userId: "user-2",
        email,
        isOnboarded: false,
      });
    });

    test("returns isOnboarded: true when existing user has profile fields", async () => {
      const email = "onboarded@example.com";
      resolves(mockGetHValueByToken, makeMagicLinkEntry(email));
      resolves(
        mockGetUserByEmail,
        makeUser({
          userId: "user-3",
          email,
          username: "jdoe",
          firstName: "Jane",
          lastName: "Doe",
        }),
      );
      resolves(mockDelKey, undefined);

      const result = await verifyMagicLinkService(RAW_TOKEN);

      expect(mockCreateUser).not.toHaveBeenCalled();
      expect(mockDelKey).toHaveBeenCalledWith(getMagicLinkKey(email));
      expect(result).toEqual({
        userId: "user-3",
        email,
        isOnboarded: true,
      });
    });
  });
});
