export interface GetWorkspaceUsersParams {
  status?: "accepted" | "pending";
  page?: number;
  limit?: number;
  name?: string;
}
