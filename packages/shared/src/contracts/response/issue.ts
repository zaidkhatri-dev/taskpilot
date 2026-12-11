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

export type GetIssueResponse = ApiResponse<GetIssueItem>;
export type CreateIssueResponse = ApiResponse<IssueItem>;
export type UpdateIssueResponse = ApiResponse<IssueItem>;
export type DeleteIssueResponse = ApiResponse<null>;
export type MoveIssueResponse = ApiResponse<IssueItem>;
export type AssignIssueResponse = ApiResponse<IssueItem>;
