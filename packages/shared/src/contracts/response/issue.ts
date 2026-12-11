import { ApiResponse } from "./common.js";

export interface IssueItem {
  id: string;
  title: string;
  description: string | null;
  position: string;
  assignedToId: string | null;
  deadline: string | null;
  createdById: string | null;
}

interface GetIssueItem {
  id: string;
  title: string;
  description: string | null;
  position: string;
  assignedTo: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    avatarId: string | null;
  } | null;
  deadline: string | null;
  createdBy: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    avatarId: string | null;
  } | null;
}

interface GetIssueCommentsItem {
  id: string;
  content: string;
  createdAt: string;
  commentedBy: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    avatarId: string | null;
  } | null;
}

interface GetIssueCommentsResponseData {
  comments: GetIssueCommentsItem[];
  page: number;
  totalPages: number;
}

export type GetIssueResponse = ApiResponse<GetIssueItem>;
export type GetIssueCommentsResponse =
  ApiResponse<GetIssueCommentsResponseData>;
export type CreateIssueResponse = ApiResponse<IssueItem>;
export type UpdateIssueResponse = ApiResponse<IssueItem>;
export type MoveIssueResponse = ApiResponse<IssueItem>;
export type AssignIssueResponse = ApiResponse<IssueItem>;
