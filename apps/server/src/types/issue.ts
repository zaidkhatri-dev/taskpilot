export interface CreateIssueParams {
  workspaceId: string;
  sectionId: string;
  title: string;
  deadline: Date | null;
  description: string | null;
  assignedToId: string | null;
  createdById: string;
}
