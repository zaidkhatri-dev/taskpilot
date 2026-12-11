import type { IssueItem } from "@repo/shared/contracts/response/issue";

export interface CreateIssueParams {
  workspaceId: string;
  sectionId: string;
  title: string;
  deadline: string | null;
  description: string | null;
  assignedToId: string | null;
  createdById: string;
}

export type MoveIssueResult =
  | { ok: true; data: IssueItem }
  | { ok: false; message: string; status: number };
