export const WORKSPACE_MEMBERSHIP_ROLES = ["admin", "member", "owner"] as const;

export type WorkspaceMembershipRoles =
  (typeof WORKSPACE_MEMBERSHIP_ROLES)[number];
