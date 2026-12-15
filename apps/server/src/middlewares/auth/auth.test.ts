import { beforeEach, describe, expect, mock, test } from "bun:test";
import { AppError } from "@/errors/app-error/app-error.js";
import {
  createMockNext,
  createMockReq,
  createMockRes,
} from "@/middlewares/test-utils.js";
import { requireAuth, requireGuest, requireOnboarding } from "./auth.js";

const mockGetMembership = mock(async () => null as { role: string } | null);

void mock.module("@/modules/membership/repository.js", () => ({
  getUserWorkspaceMembershipFromIds: mockGetMembership,
}));

const { requireWorkspacePermission } = await import("./auth.js");

describe("auth middlewares", () => {
  const res = createMockRes();

  beforeEach(() => {
    mockGetMembership.mockReset();
  });

  describe("requireAuth", () => {
    test("calls next() when session has userId and email", () => {
      const req = createMockReq({
        session: { userId: "u1", email: "a@b.com" } as never,
      });
      const next = createMockNext();

      requireAuth(req, res, next);

      expect(next).toHaveBeenCalledWith();
    });

    test("forwards 401 AppError when session is missing userId or email", () => {
      const req = createMockReq({ session: {} as never });
      const next = createMockNext();

      requireAuth(req, res, next);

      const err = next.mock.calls[0]?.[0] as AppError;
      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(401);
    });
  });

  describe("requireOnboarding", () => {
    test("calls next() when isOnboarded is true", () => {
      const req = createMockReq({ session: { isOnboarded: true } as never });
      const next = createMockNext();

      requireOnboarding(req, res, next);

      expect(next).toHaveBeenCalledWith();
    });

    test("forwards 403 AppError when isOnboarded is falsy", () => {
      const req = createMockReq({ session: { isOnboarded: false } as never });
      const next = createMockNext();

      requireOnboarding(req, res, next);

      const err = next.mock.calls[0]?.[0] as AppError;
      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(403);
    });
  });

  describe("requireGuest", () => {
    test("calls next() when session has no userId or email", () => {
      const req = createMockReq({ session: {} as never });
      const next = createMockNext();

      requireGuest(req, res, next);

      expect(next).toHaveBeenCalledWith();
    });

    test("forwards 401 AppError when user is already authenticated", () => {
      const req = createMockReq({ session: { userId: "u1" } as never });
      const next = createMockNext();

      requireGuest(req, res, next);

      const err = next.mock.calls[0]?.[0] as AppError;
      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(401);
    });
  });

  describe("requireWorkspacePermission", () => {
    test("forwards 401 when userId is missing", async () => {
      const mw = requireWorkspacePermission("board:view");
      const req = createMockReq({ params: { workspaceId: "ws-1" } });
      const next = createMockNext();

      await mw(req, res, next);

      const err = next.mock.calls[0]?.[0] as AppError;
      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(401);
    });

    test("forwards 400 when workspaceId param is missing", async () => {
      const mw = requireWorkspacePermission("board:view");
      const req = createMockReq({ session: { userId: "u1" } as never });
      const next = createMockNext();

      await mw(req, res, next);

      const err = next.mock.calls[0]?.[0] as AppError;
      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(400);
    });

    test("forwards 403 when user is not a workspace member", async () => {
      mockGetMembership.mockResolvedValueOnce(null);
      const mw = requireWorkspacePermission("board:view");
      const req = createMockReq({
        params: { workspaceId: "ws-1" },
        session: { userId: "u1" } as never,
      });
      const next = createMockNext();

      await mw(req, res, next);

      const err = next.mock.calls[0]?.[0] as AppError;
      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(403);
    });

    test("sets req.workspaceRole and calls next() when permitted", async () => {
      mockGetMembership.mockResolvedValueOnce({ role: "admin" });
      const mw = requireWorkspacePermission("board:view");
      const req = createMockReq({
        params: { workspaceId: "ws-1" },
        session: { userId: "u1" } as never,
      });
      const next = createMockNext();

      await mw(req, res, next);

      expect(req.workspaceRole).toBe("admin");
      expect(next).toHaveBeenCalledWith();
    });
  });
});
