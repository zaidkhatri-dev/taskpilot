import { describe, it, expect, mock, beforeEach } from "bun:test";
import { AppError } from "@/errors/app-error/app-error.js";

const mockCreateSection = mock();
const mockDeleteSection = mock();
const mockGetSection = mock();
const mockMoveSection = mock();
const mockUpdateSection = mock();

void mock.module("./repository.js", () => ({
  createSection: mockCreateSection,
  deleteSection: mockDeleteSection,
  getSection: mockGetSection,
  moveSection: mockMoveSection,
  updateSection: mockUpdateSection,
}));

const {
  createSectionService,
  updateSectionService,
  moveSectionService,
  deleteSectionService,
} = await import("./services.js");

describe("section services", () => {
  beforeEach(() => {
    mockCreateSection.mockReset();
    mockDeleteSection.mockReset();
    mockGetSection.mockReset();
    mockMoveSection.mockReset();
    mockUpdateSection.mockReset();
  });

  describe("createSectionService", () => {
    it("throws 404 AppError when board is not found", async () => {
      mockCreateSection.mockResolvedValue(null);

      const err = await createSectionService(
        "board-1",
        "Todo",
        "ws-1",
      ).catch((e) => e);

      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(404);
      expect(err.message).toBe("Board not found");
    });

    it("creates and returns section when board exists", async () => {
      const section = { id: "sec-1", title: "Todo" };
      mockCreateSection.mockResolvedValue(section);

      const result = await createSectionService("board-1", "Todo", "ws-1");

      expect(mockCreateSection).toHaveBeenCalledWith(
        "board-1",
        "Todo",
        "ws-1",
      );
      expect(result).toEqual(section);
    });
  });

  describe("updateSectionService", () => {
    it("throws 404 AppError when section does not exist", async () => {
      mockGetSection.mockResolvedValue(null);

      const err = await updateSectionService(
        "sec-1",
        "In Progress",
        "ws-1",
      ).catch((e) => e);

      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(404);
      expect(err.message).toBe(
        "Section you are trying to update does not exist",
      );
      expect(mockUpdateSection).not.toHaveBeenCalled();
    });

    it("returns existing section without updating when title is unchanged", async () => {
      const existing = { id: "sec-1", title: "Todo" };
      mockGetSection.mockResolvedValue(existing);

      const result = await updateSectionService("sec-1", "Todo", "ws-1");

      expect(result).toEqual(existing);
      expect(mockUpdateSection).not.toHaveBeenCalled();
    });

    it("throws 404 AppError when updateSection returns null", async () => {
      mockGetSection.mockResolvedValue({ id: "sec-1", title: "Todo" });
      mockUpdateSection.mockResolvedValue(null);

      const err = await updateSectionService(
        "sec-1",
        "In Progress",
        "ws-1",
      ).catch((e) => e);

      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(404);
      expect(err.message).toBe(
        "Section you are trying to update does not exist",
      );
    });

    it("updates and returns section when title changed", async () => {
      const updated = { id: "sec-1", title: "In Progress" };
      mockGetSection.mockResolvedValue({ id: "sec-1", title: "Todo" });
      mockUpdateSection.mockResolvedValue(updated);

      const result = await updateSectionService(
        "sec-1",
        "In Progress",
        "ws-1",
      );

      expect(mockUpdateSection).toHaveBeenCalledWith(
        "sec-1",
        "In Progress",
        "ws-1",
      );
      expect(result).toEqual(updated);
    });
  });

  describe("moveSectionService", () => {
    it("throws 404 AppError when section is not found", async () => {
      mockMoveSection.mockResolvedValue(null);

      const err = await moveSectionService(
        "sec-1",
        null,
        "sec-2",
        "ws-1",
      ).catch((e) => e);

      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(404);
      expect(err.message).toBe("Section not found");
    });

    it("throws AppError with repository status and message when move fails", async () => {
      mockMoveSection.mockResolvedValue({
        ok: false,
        message: "Invalid target position",
        status: 400,
      });

      const err = await moveSectionService(
        "sec-1",
        "sec-2",
        "sec-3",
        "ws-1",
      ).catch((e) => e);

      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(400);
      expect(err.message).toBe("Invalid target position");
    });

    it("returns moved section data when move succeeds", async () => {
      const movedData = { id: "sec-1", position: "a1" };
      mockMoveSection.mockResolvedValue({ ok: true, data: movedData });

      const result = await moveSectionService("sec-1", null, "sec-2", "ws-1");

      expect(mockMoveSection).toHaveBeenCalledWith(
        "sec-1",
        null,
        "sec-2",
        "ws-1",
      );
      expect(result).toEqual(movedData);
    });
  });

  describe("deleteSectionService", () => {
    it("throws 404 AppError when section does not exist", async () => {
      mockDeleteSection.mockResolvedValue(null);

      const err = await deleteSectionService("sec-1", "ws-1").catch((e) => e);

      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(404);
      expect(err.message).toBe(
        "Section you are trying to delete does not exist",
      );
    });

    it("resolves when section is deleted", async () => {
      mockDeleteSection.mockResolvedValue({ id: "sec-1" });

      await expect(
        deleteSectionService("sec-1", "ws-1"),
      ).resolves.toBeUndefined();
      expect(mockDeleteSection).toHaveBeenCalledWith("sec-1", "ws-1");
    });
  });
});
