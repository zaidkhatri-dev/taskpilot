import type { WorkspaceMembershipRoles } from "./roles.js";

export const PERMISSIONS: Readonly<Record<string, WorkspaceMembershipRoles[]>> =
  {
    "board:view": ["admin", "member", "owner"],
    "board:create": ["admin", "owner"],
    "board:update": ["admin", "owner"],
    "board:delete": ["admin", "owner"],
    "board:active-users": ["admin", "member", "owner"],
    "workspace:update": ["owner"],
    "workspace:leave": ["member", "admin"],
    "workspace:delete": ["owner"],
    "workspace:transfer": ["owner"],
    "user:view": ["admin", "owner"],
    "user:invite": ["admin", "owner"],
    "user:remove": ["admin", "owner"],
    "user:change-role": ["owner"],
    "section:create": ["admin", "owner"],
    "section:update": ["admin", "owner"],
    "section:delete": ["admin", "owner"],
    "issue:create": ["admin", "owner", "member"],
    "issue:view": ["admin", "owner", "member"],
    "issue:assign": ["admin", "owner", "member"],
    "issue:update": ["admin", "owner", "member"],
    "issue:delete": ["admin", "owner", "member"],
    "comment:create": ["admin", "owner", "member"],
    "comment:update": ["admin", "owner", "member"],
    "comment:delete": ["admin", "owner", "member"],
    "comment:view": ["admin", "owner", "member"],
  };
export type Permission = keyof typeof PERMISSIONS;

export type TargetedAction = "user:view" | "user:invite" | "user:remove";
export const TARGET_PERMISSIONS: Readonly<
  Record<
    TargetedAction,
    Partial<
      Record<WorkspaceMembershipRoles, readonly WorkspaceMembershipRoles[]>
    >
  >
> = {
  "user:view": { owner: ["admin", "member"], admin: ["member"] },
  "user:remove": { owner: ["admin", "member"], admin: ["member"] },
  // for invite, the "target" is the role being assigned to the invitee
  "user:invite": { owner: ["admin", "member"], admin: ["member"] },
};
