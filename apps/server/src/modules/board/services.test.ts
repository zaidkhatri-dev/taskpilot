import { describe, it, expect, mock, beforeEach } from "bun:test";
import { AppError } from "@/errors/app-error/app-error.js";

const mockCreateBoard = mock();
const mockGetBoards = mock();
const mockGetBoard = mock();
const mockGetBoardWithSectionsAndIssues = mock();
const mockUpdateBoard = mock();
const mockDeleteBoard = mock();

void void mock.module("./repository.js", () => ({
  createBoard: mockCreateBoard,
  getBoards: mockGetBoards,
  getBoard: mockGetBoard,
  getBoardWithSectionsAndIssues: mockGetBoardWithSectionsAndIssues,
  updateBoard: mockUpdateBoard,
  deleteBoard: mockDeleteBoard,
}));

const { getBoardService, updateBoardService, deleteBoardService } =
  await import("./services.js");

describe("board services", () => {
  beforeEach(() => {
    mockCreateBoard.mockReset();
    mockGetBoards.mockReset();
    mockGetBoard.mockReset();
    mockGetBoardWithSectionsAndIssues.mockReset();
    mockUpdateBoard.mockReset();
    mockDeleteBoard.mockReset();
  });

  describe("getBoardService", () => {
    it("throws 404 AppError when board is not found", async () => {
      mockGetBoardWithSectionsAndIssues.mockResolvedValue(null);

      const err = await getBoardService("board-1", "ws-1").catch((e) => e);
      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(404);
      expect(err.message).toBe("Board not found");
    });

    it("groups issues by section and maps assignedTo", async () => {
      const board = { id: "board-1", name: "Roadmap" };
      const sections = [
        { id: "sec-1", title: "Todo" },
        { id: "sec-2", title: "Done" },
      ];
      const issues = [
        {
          id: "iss-1",
          title: "Assigned issue",
          sectionId: "sec-1",
          deadline: "2026-12-31",
          createdById: "creator-1",
          assignedTo: {
            id: "user-1",
            firstName: "Jane",
            lastName: "Doe",
            avatarId: "av-1",
            extraField: "ignored",
          },
        },
        {
          id: "iss-2",
          title: "Unassigned issue",
          sectionId: "sec-1",
          deadline: null,
          createdById: "creator-2",
          assignedTo: null,
        },
      ];

      mockGetBoardWithSectionsAndIssues.mockResolvedValue({
        board,
        sections,
        issues,
      });

      const result = await getBoardService("board-1", "ws-1");

      expect(mockGetBoardWithSectionsAndIssues).toHaveBeenCalledWith(
        "board-1",
        "ws-1",
      );
      expect(result).toEqual({
        board,
        sections: [
          {
            id: "sec-1",
            title: "Todo",
            issues: [
              {
                id: "iss-1",
                title: "Assigned issue",
                deadline: "2026-12-31",
                createdById: "creator-1",
                assignedTo: {
                  id: "user-1",
                  firstName: "Jane",
                  lastName: "Doe",
                  avatarId: "av-1",
                },
              },
              {
                id: "iss-2",
                title: "Unassigned issue",
                deadline: null,
                createdById: "creator-2",
                assignedTo: null,
              },
            ],
          },
          {
            id: "sec-2",
            title: "Done",
            issues: [],
          },
        ],
      });
    });
  });

  describe("updateBoardService", () => {
    it("throws 404 AppError when board does not exist", async () => {
      mockGetBoard.mockResolvedValue(null);

      const err = await updateBoardService("board-1", "ws-1", {
        name: "New Name",
      }).catch((e) => e);
      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(404);
      expect(err.message).toBe("Board you are trying to update does not exist");
      expect(mockUpdateBoard).not.toHaveBeenCalled();
    });

    it("returns existing board without updating when values are unchanged", async () => {
      const existing = { id: "board-1", name: "Same", description: "Desc" };
      mockGetBoard.mockResolvedValue(existing);

      const result = await updateBoardService("board-1", "ws-1", {
        name: "Same",
        description: "Desc",
      });

      expect(result).toEqual(existing);
      expect(mockUpdateBoard).not.toHaveBeenCalled();
    });

    it("throws 404 AppError when updateBoard returns null", async () => {
      mockGetBoard.mockResolvedValue({
        id: "board-1",
        name: "Old",
        description: null,
      });
      mockUpdateBoard.mockResolvedValue(null);

      const err = await updateBoardService("board-1", "ws-1", {
        name: "New",
      }).catch((e) => e);
      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(404);
      expect(err.message).toBe("Board you are trying to update does not exist");
    });

    it("updates and returns the board when values changed", async () => {
      const existing = { id: "board-1", name: "Old", description: null };
      const updated = { id: "board-1", name: "New", description: null };
      mockGetBoard.mockResolvedValue(existing);
      mockUpdateBoard.mockResolvedValue(updated);

      const result = await updateBoardService("board-1", "ws-1", {
        name: "New",
      });

      expect(mockUpdateBoard).toHaveBeenCalledWith("board-1", "ws-1", {
        name: "New",
      });
      expect(result).toEqual(updated);
    });
  });

  describe("deleteBoardService", () => {
    it("throws 404 AppError when board does not exist", async () => {
      mockDeleteBoard.mockResolvedValue(null);

      const err = await deleteBoardService("board-1", "ws-1").catch((e) => e);
      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(404);
      expect(err.message).toBe("Board you are trying to delete does not exist");
    });

    it("resolves when board is deleted", async () => {
      mockDeleteBoard.mockResolvedValue({ id: "board-1" });

      await expect(
        deleteBoardService("board-1", "ws-1"),
      ).resolves.toBeUndefined();
      expect(mockDeleteBoard).toHaveBeenCalledWith("board-1", "ws-1");
    });
  });
});
