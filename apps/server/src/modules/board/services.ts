import { AppError } from "@/errors/app-error.js";
import { isUnchanged } from "@/utils/miscellaneous.js";
import {
  createBoard,
  getBoards,
  getBoard,
  getBoardWithSectionsAndIssues,
  updateBoard,
  deleteBoard,
} from "./repository.js";
import { Board } from "@repo/shared/contracts/response/board";

export const getBoardsService = async (workspaceId: string) => {
  const boards = await getBoards(workspaceId);
  return boards;
};

export const getBoardService = async (boardId: string, workspaceId: string) => {
  const result = await getBoardWithSectionsAndIssues(boardId, workspaceId);
  if (!result) throw new AppError("Board not found", 404);

  const { board, sections, issues } = result;

  const issuesBySection = new Map<
    string,
    Board["sections"][number]["issues"]
  >();
  for (const { sectionId, deadline, assignedTo, ...issue } of issues) {
    const mappedIssue: Board["sections"][number]["issues"][number] = {
      ...issue,
      deadline: deadline ? deadline.toISOString() : null,
      assignedTo: assignedTo?.id
        ? {
            id: assignedTo.id,
            firstName: assignedTo.firstName,
            lastName: assignedTo.lastName,
            avatarId: assignedTo.avatarId,
          }
        : null,
    };
    const list = issuesBySection.get(sectionId);
    if (list) list.push(mappedIssue);
    else issuesBySection.set(sectionId, [mappedIssue]);
  }

  return {
    board,
    sections: sections.map((section) => ({
      ...section,
      issues: issuesBySection.get(section.id) ?? [],
    })),
  };
};

export const createBoardService = async (
  workspaceId: string,
  name: string,
  description: string | null,
) => {
  const board = await createBoard(workspaceId, name, description);
  return board;
};

export const updateBoardService = async (
  boardId: string,
  workspaceId: string,
  values: { name?: string; description?: string | null },
) => {
  const existing = await getBoard(boardId, workspaceId);
  if (!existing)
    throw new AppError("Board you are trying to update does not exist", 404);

  if (isUnchanged(values, existing)) return existing;

  const board = await updateBoard(boardId, workspaceId, values);

  if (!board)
    throw new AppError("Board you are trying to update does not exist", 404);
  return board;
};

export const deleteBoardService = async (
  boardId: string,
  workspaceId: string,
) => {
  const board = await deleteBoard(boardId, workspaceId);
  if (!board)
    throw new AppError("Board you are trying to delete does not exist", 404);
};
