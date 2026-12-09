export interface EmailJobData {
  from: string;
  to: string;
  subject: string;
  html: string;
}

export const PERMISSIONS: Readonly<Record<string, WorkspaceMembershipRoles[]>> =
  {
    "board:view": ["admin", "member", "owner"],
    "board:create": ["admin", "owner"],
    "board:update": ["admin", "owner"],
    "board:delete": ["admin", "owner"],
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
  };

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

export type Permission = keyof typeof PERMISSIONS;
export type WorkspaceMembershipRoles = "admin" | "member" | "owner";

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
  "assign:self-takeover": { owner: "any", admin: "any" },
  "assign:other": {
    owner: "any",
    admin: "any",
    member: ["creator", "assignee"],
  },
  "unassign:self": { owner: "any", admin: "any", member: "any" },
  "unassign:other": { owner: "any", admin: "any" },
};
