import { describe, it, expect, mock, beforeEach } from "bun:test";
import { AppError } from "@/errors/app-error/app-error.js";

const mockCreateSection = mock();
const mockDeleteSection = mock();
const mockGetSection = mock();
const mockMoveSection = mock();
const mockUpdateSection = mock();

const allMocks = [
  mockCreateSection,
  mockDeleteSection,
  mockGetSection,
  mockMoveSection,
  mockUpdateSection,
];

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

// ---------- helpers & fixtures ----------

type AnyMock = ReturnType<typeof mock>;

/** Single cast point so fixtures don't need to match repository return types exactly. */
const resolves = (fn: AnyMock, value: unknown) =>
  fn.mockResolvedValue(value as never);

const getError = async (fn: () => Promise<unknown>): Promise<AppError> => {
  try {
    await fn();
  } catch (e) {
    expect(e).toBeInstanceOf(AppError);
    return e as AppError;
  }
  throw new Error("Expected function to throw, but it resolved");
};

const WS = "ws-1";
const BOARD_ID = "board-1";
const SECTION_ID = "sec-1";

type SectionFixture = {
  id: string;
  title: string;
  position: string;
};

const makeSection = (
  overrides: Partial<SectionFixture> = {},
): SectionFixture => ({
  id: SECTION_ID,
  title: "Todo",
  position: "a0",
  ...overrides,
});

const UPDATE_NOT_FOUND = "Section you are trying to update does not exist";
const DELETE_NOT_FOUND = "Section you are trying to delete does not exist";

// ---------- tests ----------

describe("section services", () => {
  beforeEach(() => {
    allMocks.forEach((m) => m.mockReset());
  });

  describe("createSectionService", () => {
    it("throws 404 AppError when board is not found", async () => {
      resolves(mockCreateSection, null);

      const err = await getError(() =>
        createSectionService(BOARD_ID, "Todo", WS),
      );

      expect(err.statusCode).toBe(404);
      expect(err.message).toBe("Board not found");
      expect(mockCreateSection).toHaveBeenCalledWith(BOARD_ID, "Todo", WS);
    });

    it("creates and returns section when board exists", async () => {
      const section = makeSection();
      resolves(mockCreateSection, section);

      const result = await createSectionService(BOARD_ID, "Todo", WS);

      expect(mockCreateSection).toHaveBeenCalledWith(BOARD_ID, "Todo", WS);
      expect(result).toEqual(section);
    });
  });

  describe("updateSectionService", () => {
    it("throws 404 AppError when section does not exist", async () => {
      resolves(mockGetSection, null);

      const err = await getError(() =>
        updateSectionService(SECTION_ID, "In Progress", WS),
      );

      expect(err.statusCode).toBe(404);
      expect(err.message).toBe(UPDATE_NOT_FOUND);
      expect(mockGetSection).toHaveBeenCalledWith(SECTION_ID, WS);
      expect(mockUpdateSection).not.toHaveBeenCalled();
    });

    it("returns existing section without updating when title is unchanged", async () => {
      const existing = makeSection({ title: "Todo" });
      resolves(mockGetSection, existing);

      const result = await updateSectionService(SECTION_ID, "Todo", WS);

      expect(mockGetSection).toHaveBeenCalledWith(SECTION_ID, WS);
      expect(result).toEqual(existing);
      expect(mockUpdateSection).not.toHaveBeenCalled();
    });

    it("throws 404 AppError when updateSection returns null", async () => {
      resolves(mockGetSection, makeSection());
      resolves(mockUpdateSection, null);

      const err = await getError(() =>
        updateSectionService(SECTION_ID, "In Progress", WS),
      );

      expect(err.statusCode).toBe(404);
      expect(err.message).toBe(UPDATE_NOT_FOUND);
    });

    it("updates and returns section when title changed", async () => {
      const updated = makeSection({ title: "In Progress" });
      resolves(mockGetSection, makeSection({ title: "Todo" }));
      resolves(mockUpdateSection, updated);

      const result = await updateSectionService(SECTION_ID, "In Progress", WS);

      expect(mockUpdateSection).toHaveBeenCalledWith(
        SECTION_ID,
        "In Progress",
        WS,
      );
      expect(result).toEqual(updated);
    });
  });

  describe("moveSectionService", () => {
    it("throws 404 AppError when section is not found", async () => {
      resolves(mockMoveSection, null);

      const err = await getError(() =>
        moveSectionService(SECTION_ID, null, "sec-2", WS),
      );

      expect(err.statusCode).toBe(404);
      expect(err.message).toBe("Section not found");
    });

    it("throws AppError with repository status and message when move fails", async () => {
      resolves(mockMoveSection, {
        ok: false,
        message: "Invalid target position",
        status: 400,
      });

      const err = await getError(() =>
        moveSectionService(SECTION_ID, "sec-2", "sec-3", WS),
      );

      expect(err.statusCode).toBe(400);
      expect(err.message).toBe("Invalid target position");
    });

    it("returns moved section data when move succeeds", async () => {
      const movedData = makeSection({ position: "a1" });
      resolves(mockMoveSection, { ok: true, data: movedData });

      const result = await moveSectionService(SECTION_ID, null, "sec-2", WS);

      expect(mockMoveSection).toHaveBeenCalledWith(
        SECTION_ID,
        null,
        "sec-2",
        WS,
      );
      expect(result).toEqual(movedData);
    });
  });

  describe("deleteSectionService", () => {
    it("throws 404 AppError when section does not exist", async () => {
      resolves(mockDeleteSection, null);

      const err = await getError(() => deleteSectionService(SECTION_ID, WS));

      expect(err.statusCode).toBe(404);
      expect(err.message).toBe(DELETE_NOT_FOUND);
      expect(mockDeleteSection).toHaveBeenCalledWith(SECTION_ID, WS);
    });

    it("resolves when section is deleted", async () => {
      resolves(mockDeleteSection, makeSection());

      await expect(
        deleteSectionService(SECTION_ID, WS),
      ).resolves.toBeUndefined();
      expect(mockDeleteSection).toHaveBeenCalledWith(SECTION_ID, WS);
    });
  });
});
