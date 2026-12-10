export interface CreateIssueParams {
  workspaceId: string;
  sectionId: string;
  title: string;
  deadline: string | null;
  description: string | null;
  assignedToId: string | null;
  createdById: string;
}
