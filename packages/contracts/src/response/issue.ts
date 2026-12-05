import { ApiResponse } from "./common.js";

interface IssueItem {
  id: string;
  title: string;
  description: string | null;
  position: string;
  assignedToId: string | null;
  deadline: string | null;
}

export type GetIssuesResponse = ApiResponse<IssueItem[]>;
export type CreateIssueResponse = ApiResponse<IssueItem>;
export type UpdateIssueResponse = ApiResponse<IssueItem>;
export type DeleteIssueResponse = ApiResponse<null>;
export type MoveIssueResponse = ApiResponse<IssueItem>;
