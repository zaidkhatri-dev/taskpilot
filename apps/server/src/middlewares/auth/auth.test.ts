import { beforeEach, describe, expect, mock, test } from "bun:test";
import type { Request } from "express";
import {
  createMockNext,
  createMockReq,
  createMockRes,
  expectNextAppError,
  expectNextCalled,
} from "@/utils/test/middleware-test-utils.js";
import { requireAuth, requireGuest, requireOnboarding } from "./auth.js";

const mockGetMembership = mock(async () => null as { role: string } | null);

const actualMembershipRepo = await import("@/modules/membership/repository.js");

void mock.module("@/modules/membership/repository.js", () => ({
  ...actualMembershipRepo,
  getUserWorkspaceMembershipFromIds: mockGetMembership,
}));

const { requireWorkspacePermission } = await import("./auth.js");

// ---------- helpers & fixtures ----------

const WS = "ws-1";
const USER_ID = "u1";
const EMAIL = "a@b.com";

// ---------- tests ----------

describe("auth middlewares", () => {
  const res = createMockRes();

  beforeEach(() => {
    mockGetMembership.mockReset();
  });

  describe("requireAuth", () => {
    test("calls next() when session has userId and email", () => {
      const req = createMockReq({
        session: { userId: USER_ID, email: EMAIL } as never,
      });
      const next = createMockNext();

      requireAuth(req, res, next);

      expectNextCalled(next);
    });

    test("forwards 401 AppError when session is missing userId or email", () => {
      const req = createMockReq({ session: {} as never });
      const next = createMockNext();

      requireAuth(req, res, next);

      expectNextAppError(next, 401);
    });
  });

  describe("requireOnboarding", () => {
    test("calls next() when isOnboarded is true", () => {
      const req = createMockReq({ session: { isOnboarded: true } as never });
      const next = createMockNext();

      requireOnboarding(req, res, next);

      expectNextCalled(next);
    });

    test("forwards 403 AppError when isOnboarded is falsy", () => {
      const req = createMockReq({ session: { isOnboarded: false } as never });
      const next = createMockNext();

      requireOnboarding(req, res, next);

      expectNextAppError(next, 403);
    });
  });

  describe("requireGuest", () => {
    test("calls next() when session has no userId or email", () => {
      const req = createMockReq({ session: {} as never });
      const next = createMockNext();

      requireGuest(req, res, next);

      expectNextCalled(next);
    });

    test("forwards 401 AppError when user is already authenticated", () => {
      const req = createMockReq({ session: { userId: USER_ID } as never });
      const next = createMockNext();

      requireGuest(req, res, next);

      expectNextAppError(next, 401);
    });
  });

  describe("requireWorkspacePermission", () => {
    const runPermission = async (reqOverrides: Partial<Request> = {}) => {
      const mw = requireWorkspacePermission("board:view");
      const req = createMockReq(reqOverrides);
      const next = createMockNext();
      await mw(req, res, next);
      return { req, next };
    };

    test("forwards 401 when userId is missing", async () => {
      const { next } = await runPermission({ params: { workspaceId: WS } });

      expectNextAppError(next, 401);
    });

    test("forwards 400 when workspaceId param is missing", async () => {
      const { next } = await runPermission({
        session: { userId: USER_ID } as never,
      });

      expectNextAppError(next, 400);
    });

    test("forwards 403 when user is not a workspace member", async () => {
      mockGetMembership.mockResolvedValueOnce(null);
      const { next } = await runPermission({
        params: { workspaceId: WS },
        session: { userId: USER_ID } as never,
      });

      expectNextAppError(next, 403);
    });

    test("sets req.workspaceRole and calls next() when permitted", async () => {
      mockGetMembership.mockResolvedValueOnce({ role: "admin" });
      const { req, next } = await runPermission({
        params: { workspaceId: WS },
        session: { userId: USER_ID } as never,
      });

      expect(req.workspaceRole).toBe("admin");
      expectNextCalled(next);
    });
  });
});
