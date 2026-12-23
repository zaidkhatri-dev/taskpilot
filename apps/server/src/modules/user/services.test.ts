import { describe, test, expect, mock, beforeEach } from "bun:test";
import {
  expectAppError,
  resetMocks,
  resolves,
} from "@/utils/test/services-test-utils.js";

const mockGetUserById = mock();
const mockOnboardUser = mock();
const mockUpdateUser = mock();
const mockGetWorkspaceInvitations = mock();
const mockGetUserByUsername = mock();

const allMocks = [
  mockGetUserById,
  mockOnboardUser,
  mockUpdateUser,
  mockGetWorkspaceInvitations,
  mockGetUserByUsername,
];

void mock.module("@/modules/user/repository.js", () => ({
  getUserById: mockGetUserById,
  onboardUser: mockOnboardUser,
  updateUser: mockUpdateUser,
  getUserByUsername: mockGetUserByUsername,
}));

const actualMembershipRepo = await import("@/modules/membership/repository.js");

void mock.module("@/modules/membership/repository.js", () => ({
  ...actualMembershipRepo,
  getWorkspaceInvitations: mockGetWorkspaceInvitations,
}));

const { onboardingService, updateMeService, checkUsernameAvailabilityService } =
  await import("./services.js");

// ---------- helpers & fixtures ----------

const USER_ID = "user-1";
const ACCOUNT_NOT_FOUND = "Your account was not found";
const ONBOARDING_ARGS = [
  USER_ID,
  "jdoe",
  "avatar-1" as never,
  "Jane",
  "Doe",
] as const;

const makeUser = (overrides: Record<string, unknown> = {}) => ({
  id: USER_ID,
  email: "jane@example.com",
  username: "jdoe",
  avatarId: "avatar_01" as const,
  firstName: "Jane",
  lastName: "Doe",
  ...overrides,
});

// ---------- tests ----------

describe("user services", () => {
  beforeEach(() => {
    resetMocks(...allMocks);
  });

  describe("onboardingService", () => {
    test("throws 400 AppError when onboardUser returns null", async () => {
      resolves(mockOnboardUser, undefined);

      await expectAppError(
        () => onboardingService(...ONBOARDING_ARGS),
        400,
        "Failed to create your account",
      );
    });

    test("returns sessionData when onboarding succeeds", async () => {
      const sessionData = {
        userId: USER_ID,
        email: "jane@example.com",
      };
      resolves(mockOnboardUser, sessionData);

      const result = await onboardingService(...ONBOARDING_ARGS);

      expect(result).toEqual(sessionData);
    });
  });

  describe("checkUsernameAvailabilityService", () => {
    test("returns true when username is available", async () => {
      resolves(mockGetUserByUsername, undefined);

      const result = await checkUsernameAvailabilityService("jdoe");

      expect(result).toBe(true);
    });

    test("returns false when username is taken", async () => {
      const user = makeUser();

      resolves(mockGetUserByUsername, {
        id: user.id,
        username: user.username,
      });

      const result = await checkUsernameAvailabilityService("jdoe");

      expect(result).toBe(false);
    });
  });

  describe("updateMeService", () => {
    test("throws 404 AppError when user is not found", async () => {
      resolves(mockGetUserById, undefined);

      await expectAppError(
        () => updateMeService(USER_ID, "newname"),
        404,
        ACCOUNT_NOT_FOUND,
      );
      expect(mockUpdateUser).not.toHaveBeenCalled();
    });

    test("returns existing user without updating when fields are unchanged", async () => {
      const existing = makeUser();
      resolves(mockGetUserById, existing);

      const result = await updateMeService(
        USER_ID,
        "jdoe",
        "avatar_01",
        "Jane",
        "Doe",
      );

      expect(result).toEqual(existing);
      expect(mockUpdateUser).not.toHaveBeenCalled();
    });

    test("throws 404 AppError when updateUser returns null", async () => {
      resolves(mockGetUserById, makeUser({ avatarId: "avatar-1" }));
      resolves(mockUpdateUser, undefined);

      await expectAppError(
        () => updateMeService(USER_ID, "newname"),
        404,
        ACCOUNT_NOT_FOUND,
      );
    });

    test("updates and returns user when fields changed", async () => {
      const updated = makeUser({ username: "newname" });
      resolves(mockGetUserById, makeUser({ avatarId: "avatar-1" }));
      resolves(mockUpdateUser, updated);

      const result = await updateMeService(USER_ID, "newname");

      expect(mockUpdateUser).toHaveBeenCalledWith(
        USER_ID,
        "newname",
        undefined,
        undefined,
        undefined,
      );
      expect(result).toEqual(updated);
    });
  });
});
