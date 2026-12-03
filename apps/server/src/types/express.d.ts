import type { WorkspaceMembershipRoles } from "@repo/contracts/miscellaneous/auth";

declare global {
  namespace Express {
    interface Request {
      workspaceRole?: WorkspaceMembershipRoles;
    }
  }
}
