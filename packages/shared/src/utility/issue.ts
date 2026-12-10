import {
  AssignmentScenario,
  ASSIGNMENT_PERMISSIONS,
} from "../contracts/permissions/issue.js";
import type { WorkspaceMembershipRoles } from "../contracts/permissions/roles.js";

export const resolveAssignmentScenario = (
  assignToId: string | null,
  actorId: string,
  currentAssigneeId: string | null,
): AssignmentScenario | null => {
  // Same end state: covers assigning the current assignee again
  // and unassigning an already unassigned card
  if (assignToId === currentAssigneeId) return null;

  if (assignToId === null) {
    return currentAssigneeId === actorId ? "unassign:self" : "unassign:other";
  }

  if (assignToId === actorId) {
    return currentAssigneeId === null
      ? "assign:self-unassigned"
      : "assign:self-takeover";
  }

  return "assign:other";
};

export const canPerformAssignment = (
  role: WorkspaceMembershipRoles,
  scenario: AssignmentScenario,
  relation: { isCreator: boolean; isAssignee: boolean },
): boolean => {
  const rule = ASSIGNMENT_PERMISSIONS[scenario][role];
  if (!rule) return false;
  if (rule === "any") return true;
  return (
    (rule.includes("creator") && relation.isCreator) ||
    (rule.includes("assignee") && relation.isAssignee)
  );
};

export const canModifyIssue = (
  role: WorkspaceMembershipRoles,
  isCreator: boolean,
): boolean => {
  return (
    role === "owner" || role === "admin" || (role === "member" && isCreator)
  );
};
