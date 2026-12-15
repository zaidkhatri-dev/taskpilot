import { describe, expect, test } from "bun:test";
import { fail, isUnchanged } from "./miscellaneous.js";

describe("miscellaneous", () => {
  describe("isUnchanged", () => {
    test("returns false when input has no defined fields", () => {
      expect(isUnchanged({}, { name: "TaskPilot" })).toBe(false);
      expect(isUnchanged({ name: undefined }, { name: "TaskPilot" })).toBe(
        false,
      );
    });

    test("returns true when all defined input fields match data", () => {
      expect(
        isUnchanged(
          { name: "TaskPilot", count: 3, extra: undefined },
          { name: "TaskPilot", count: 3, other: "ignored" },
        ),
      ).toBe(true);
    });

    test("returns false when any defined field differs", () => {
      expect(
        isUnchanged(
          { name: "TaskPilot", count: 4 },
          { name: "TaskPilot", count: 3 },
        ),
      ).toBe(false);
    });

    test("compares Date instances by timestamp", () => {
      const d1 = new Date("2026-01-01T00:00:00.000Z");
      const d2 = new Date("2026-01-01T00:00:00.000Z");
      const d3 = new Date("2026-01-02T00:00:00.000Z");

      expect(isUnchanged({ dueDate: d1 }, { dueDate: d2 })).toBe(true);
      expect(isUnchanged({ dueDate: d1 }, { dueDate: d3 })).toBe(false);
    });

    test("handles null and undefined values without coercing them to strings", () => {
      expect(isUnchanged({ assignee: null }, { assignee: null })).toBe(true);
      expect(isUnchanged({ assignee: null }, { assignee: "null" })).toBe(
        false,
      );
      expect(isUnchanged({ assignee: "null" }, { assignee: null })).toBe(
        false,
      );
      expect(isUnchanged({ assignee: null }, { assignee: undefined })).toBe(
        false,
      );
    });
  });

  describe("fail", () => {
    test("returns a structured failure object", () => {
      expect(fail(404, "Not found")).toEqual({
        ok: false,
        status: 404,
        message: "Not found",
      });
    });
  });
});
