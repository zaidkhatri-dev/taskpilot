import { describe, expect, test } from "bun:test";
import {
  buildUserNameFilter,
  buildWorkspaceUsersWhereClause,
  formatWorkspaceUser,
  getPaginationOffset,
  getTotalPages,
} from "./pagination.js";
import type { WorkspaceUserRow } from "@app-types/workspace.js";
import type { WorkspaceMembershipRoles } from "@repo/shared/contracts/permissions/roles";

describe("pagination", () => {
  describe("getPaginationOffset", () => {
    test("returns 0 for page 1", () => {
      expect(getPaginationOffset(1, 20)).toBe(0);
    });

    test("calculates offset for subsequent pages", () => {
      expect(getPaginationOffset(3, 15)).toBe(30);
    });
  });

  describe("getTotalPages", () => {
    test("clamps to at least 1 when total is 0", () => {
      expect(getTotalPages(0, 10)).toBe(1);
    });

    test("returns exact division when total is a multiple of limit", () => {
      expect(getTotalPages(20, 10)).toBe(2);
    });

    test("rounds up when there is a remainder", () => {
      expect(getTotalPages(21, 10)).toBe(3);
    });
  });

  describe("buildUserNameFilter", () => {
    test("returns undefined when name is missing or whitespace-only", () => {
      expect(buildUserNameFilter()).toBeUndefined();
      expect(buildUserNameFilter("")).toBeUndefined();
      expect(buildUserNameFilter("   \t\n  ")).toBeUndefined();
    });

    test("returns a drizzle SQL condition for single and multi-token names", () => {
      expect(buildUserNameFilter("Alice")).toBeDefined();
      expect(buildUserNameFilter("Alice Smith")).toBeDefined();
    });
  });

  describe("buildWorkspaceUsersWhereClause", () => {
    test("returns a drizzle SQL condition with and without name filter", () => {
      const withoutName = buildWorkspaceUsersWhereClause({
        workspaceId: "ws-1",
        allowedRoles: ["member"],
        isAccepted: true,
      });
      const withName = buildWorkspaceUsersWhereClause({
        workspaceId: "ws-1",
        allowedRoles: ["admin", "member"],
        isAccepted: false,
        name: "Jane",
      });

      expect(withoutName).toBeDefined();
      expect(withName).toBeDefined();
    });
  });

  describe("formatWorkspaceUser", () => {
    const baseRow: WorkspaceUserRow = {
      userId: "user-1",
      email: "jane@example.com",
      firstName: "Jane",
      lastName: "Doe",
      avatarId: "avatar_01",
      role: "admin" as WorkspaceMembershipRoles,
      updatedAt: "2026-01-05T00:00:00.000Z",
      createdAt: "2026-01-01T00:00:00.000Z",
    };

    test("includes joinedOn from updatedAt when isAccepted is true", () => {
      const formatted = formatWorkspaceUser(baseRow, true);
      expect(formatted).toEqual({
        userId: "user-1",
        email: "jane@example.com",
        firstName: "Jane",
        lastName: "Doe",
        avatarId: "avatar_01",
        role: "admin",
        joinedOn: baseRow.updatedAt,
      });
      expect("invitedOn" in formatted).toBe(false);
    });

    test("includes invitedOn from createdAt when isAccepted is false", () => {
      const formatted = formatWorkspaceUser(baseRow, false);
      expect(formatted).toEqual({
        userId: "user-1",
        email: "jane@example.com",
        firstName: "Jane",
        lastName: "Doe",
        avatarId: "avatar_01",
        role: "admin",
        invitedOn: baseRow.createdAt,
      });
      expect("joinedOn" in formatted).toBe(false);
    });
  });
});
