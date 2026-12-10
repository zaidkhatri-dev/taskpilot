import {
  Permission,
  PERMISSIONS,
  TargetedAction,
  TARGET_PERMISSIONS,
} from "../contracts/permissions/workspace.js";
import type { WorkspaceMembershipRoles } from "../contracts/permissions/roles.js";

export const checkTargetPermission = (
  action: TargetedAction,
  userRole: WorkspaceMembershipRoles,
  targetRole: WorkspaceMembershipRoles,
) => {
  return TARGET_PERMISSIONS[action]?.[userRole]?.includes(targetRole) ?? false;
};

export const checkPermission = (
  permission: Permission,
  userRole: WorkspaceMembershipRoles,
) => {
  return PERMISSIONS[permission]?.includes(userRole) ?? false;
};
