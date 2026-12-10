import type { WorkspaceMembershipRoles } from "./roles.js";

export type AssignmentAction = "assign" | "unassign";

export type AssignmentScenario =
  | "assign:self-unassigned" // card has no assignee, actor assigns self
  | "assign:self-takeover" // card held by someone else, actor assigns self
  | "assign:other" // assign (or reassign) to someone else
  | "unassign:self" // actor is the current assignee
  | "unassign:other"; // someone else is the current assignee

export type CardRelation = "creator" | "assignee";
// "any" = allowed regardless of relation; otherwise the actor needs at least one listed relation
export type AssignmentRule = "any" | readonly CardRelation[];

export const ASSIGNMENT_PERMISSIONS: Readonly<
  Record<
    AssignmentScenario,
    Partial<Record<WorkspaceMembershipRoles, AssignmentRule>>
  >
> = {
  "assign:self-unassigned": { owner: "any", admin: "any", member: "any" },
  "assign:self-takeover": { owner: "any", admin: "any", member: ["creator"] },
  "assign:other": {
    owner: "any",
    admin: "any",
    member: ["creator", "assignee"],
  },
  "unassign:self": { owner: "any", admin: "any", member: "any" },
  "unassign:other": { owner: "any", admin: "any" },
};
