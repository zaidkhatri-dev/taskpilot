import type { WorkspaceMembershipRoles } from "@repo/shared/contracts/permissions/roles";

declare global {
  namespace Express {
    interface Request {
      workspaceRole?: WorkspaceMembershipRoles;
    }
  }
}
