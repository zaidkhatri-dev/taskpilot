import {
  Permission,
  PERMISSIONS,
  WorkspaceMembershipRoles,
  TargetedAction,
  TARGET_PERMISSIONS,
} from "../miscellaneous/auth.js";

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
