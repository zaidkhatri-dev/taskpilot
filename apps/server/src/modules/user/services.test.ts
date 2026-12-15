import { describe, it, expect, mock, beforeEach } from "bun:test";
import { AppError } from "@/errors/app-error/app-error.js";

const mockGetUserById = mock();
const mockOnboardUser = mock();
const mockUpdateUser = mock();
const mockGetWorkspaceInvitations = mock();

void mock.module("@/modules/user/repository.js", () => ({
  getUserById: mockGetUserById,
  onboardUser: mockOnboardUser,
  updateUser: mockUpdateUser,
}));

void mock.module("@/modules/membership/repository.js", () => ({
  getWorkspaceInvitations: mockGetWorkspaceInvitations,
}));

const { onboardingService, updateMeService } = await import("./services.js");

describe("user services", () => {
  beforeEach(() => {
    mockGetUserById.mockReset();
    mockOnboardUser.mockReset();
    mockUpdateUser.mockReset();
    mockGetWorkspaceInvitations.mockReset();
  });

  describe("onboardingService", () => {
    it("throws 400 AppError when onboardUser returns null", async () => {
      mockOnboardUser.mockResolvedValue(null);

      const err = await onboardingService(
        "user-1",
        "jdoe",
        "avatar-1" as never,
        "Jane",
        "Doe",
      ).catch((e) => e);

      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(400);
      expect(err.message).toBe("Failed to create your account");
    });

    it("returns sessionData when onboarding succeeds", async () => {
      mockOnboardUser.mockResolvedValue({
        userId: "user-1",
        email: "jane@example.com",
      });

      const result = await onboardingService(
        "user-1",
        "jdoe",
        "avatar-1" as never,
        "Jane",
        "Doe",
      );

      expect(result).toEqual({
        userId: "user-1",
        email: "jane@example.com",
      });
    });
  });

  describe("updateMeService", () => {
    it("throws 404 AppError when user is not found", async () => {
      mockGetUserById.mockResolvedValue(null);

      const err = await updateMeService("user-1", "newname").catch((e) => e);

      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(404);
      expect(err.message).toBe("Your account was not found");
      expect(mockUpdateUser).not.toHaveBeenCalled();
    });

    it("returns existing user without updating when fields are unchanged", async () => {
      const existing = {
        id: "user-1",
        email: "jane@example.com",
        username: "jdoe",
        avatarId: "avatar_01" as const,
        firstName: "Jane",
        lastName: "Doe",
      };
      mockGetUserById.mockResolvedValue(existing);

      const result = await updateMeService(
        "user-1",
        "jdoe",
        "avatar_01",
        "Jane",
        "Doe",
      );

      expect(result).toEqual(existing);
      expect(mockUpdateUser).not.toHaveBeenCalled();
    });

    it("throws 404 AppError when updateUser returns null", async () => {
      mockGetUserById.mockResolvedValue({
        id: "user-1",
        username: "jdoe",
        avatarId: "avatar-1",
        firstName: "Jane",
        lastName: "Doe",
      });
      mockUpdateUser.mockResolvedValue(null);

      const err = await updateMeService("user-1", "newname").catch((e) => e);

      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(404);
      expect(err.message).toBe("Your account was not found");
    });

    it("updates and returns user when fields changed", async () => {
      const updated = {
        id: "user-1",
        email: "jane@example.com",
        username: "newname",
        avatarId: "avatar_01" as const,
        firstName: "Jane",
        lastName: "Doe",
      };
      mockGetUserById.mockResolvedValue({
        id: "user-1",
        username: "jdoe",
        avatarId: "avatar-1",
        firstName: "Jane",
        lastName: "Doe",
      });
      mockUpdateUser.mockResolvedValue(updated);

      const result = await updateMeService("user-1", "newname");

      expect(mockUpdateUser).toHaveBeenCalledWith(
        "user-1",
        "newname",
        undefined,
        undefined,
        undefined,
      );
      expect(result).toEqual(updated);
    });
  });
});
