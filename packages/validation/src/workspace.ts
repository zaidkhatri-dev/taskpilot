import { z } from "zod";
import {
  nameSchema100,
  idSchema,
  emailSchema,
  workspaceMembershipRoles,
} from "./shared.js";

export const workspaceParamsSchema = z.object({
  workspaceId: idSchema.shape.id,
});

export const createWorkspaceSchema = z.object({
  name: nameSchema100,
});

export const updateWorkspaceSchema = workspaceParamsSchema.extend({
  name: nameSchema100,
});

export const inviteUserSchema = workspaceParamsSchema.extend({
  email: emailSchema,
  role: workspaceMembershipRoles,
});

export const getWorkspaceUsersSchema = workspaceParamsSchema.extend({
  status: z.enum(["pending", "accepted"]).default("accepted"),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  name: nameSchema100.optional(),
});

export const getWorkspaceAllUsersSchema = workspaceParamsSchema.extend({
  name: nameSchema100.optional(),
});

export const workspaceInvitationSchema = workspaceParamsSchema.extend({
  accepted: z.boolean(),
});

export const removeUserFromWorkspaceSchema = workspaceParamsSchema.extend({
  userId: idSchema.shape.id,
});

export const changeUserRoleSchema = workspaceParamsSchema.extend({
  userId: idSchema.shape.id,
  role: workspaceMembershipRoles,
});

export const transferOwnershipSchema = workspaceParamsSchema.extend({
  userId: idSchema.shape.id,
});
