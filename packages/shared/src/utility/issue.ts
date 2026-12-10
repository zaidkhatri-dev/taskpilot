import {
  type AssignmentScenario,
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

export const getAssignmentCapabilities = (
  role: WorkspaceMembershipRoles,
  actorId: string,
  issue: { createdById: string | null; assignedToId: string | null },
) => {
  const relation = {
    isCreator: issue.createdById === actorId,
    isAssignee: issue.assignedToId === actorId,
  };

  // True only when the change is real AND the rules allow it
  const can = (targetId: string | null) => {
    const scenario = resolveAssignmentScenario(
      targetId,
      actorId,
      issue.assignedToId,
    );
    return scenario ? canPerformAssignment(role, scenario, relation) : false;
  };

  const canAssignSelf = can(actorId);
  const canAssignOther = canPerformAssignment(role, "assign:other", relation);
  const canUnassign = can(null);

  return { canAssignSelf, canAssignOther, canUnassign };
};
