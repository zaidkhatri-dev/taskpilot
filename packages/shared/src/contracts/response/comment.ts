import { ApiResponse } from "./common.js";

export interface CommentItem {
  id: string;
  content: string;
  commentedById: string;
}

export interface GetCommentItem {
  id: string;
  content: string;
  commentedBy: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    avatarId: string | null;
  } | null;
}

export type CreateCommentResponse = ApiResponse<CommentItem>;
export type UpdateCommentResponse = ApiResponse<CommentItem>;
export type GetCommentsResponse = ApiResponse<GetCommentItem[]>;
