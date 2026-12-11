import type { ApiResponse } from "./common.js";

export interface BoardItem {
  id: string;
  name: string;
  description: string | null;
}

export interface Board {
  board: {
    id: string;
    name: string;
  };
  sections: {
    id: string;
    title: string;
    issues: {
      id: string;
      title: string;
      deadline: string | null;
      assignedTo: {
        id: string;
        firstName: string | null;
        lastName: string | null;
        avatarId: string | null;
      } | null;
      createdById: string | null;
    }[];
  }[];
}

export type GetBoardsResponse = ApiResponse<BoardItem[]>;
export type GetBoardResponse = ApiResponse<Board>;
export type CreateBoardResponse = ApiResponse<BoardItem>;
export type UpdateBoardResponse = ApiResponse<BoardItem>;
