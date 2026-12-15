import { Router } from "express";
import {
  createWorkspaceController,
  getMyWorkspacesController,
  updateWorkspaceController,
  leaveWorkspaceController,
  getWorkspaceUsersController,
  workspaceInvitationController,
  deleteWorkspaceController,
  inviteUserController,
  removeUserFromWorkspaceController,
  changeUserRoleController,
  transferOwnershipController,
  getWorkspaceAllUsersController,
} from "./controller.js";
import { inputValidator } from "@/middlewares/input-validator/input-validator.js";
import {
  workspaceParamsSchema,
  createWorkspaceSchema,
  updateWorkspaceSchema,
  inviteUserSchema,
  getWorkspaceUsersSchema,
  workspaceInvitationSchema,
  removeUserFromWorkspaceSchema,
  changeUserRoleSchema,
  transferOwnershipSchema,
  getWorkspaceAllUsersSchema,
} from "@repo/validation/workspace";
import { requireWorkspacePermission } from "@/middlewares/auth/auth.js";

const router: Router = Router();

router.get("/", getMyWorkspacesController);

router.post(
  "/",
  inputValidator({
    body: createWorkspaceSchema,
  }),
  createWorkspaceController,
);

router.patch(
  "/:workspaceId",
  inputValidator({
    params: workspaceParamsSchema,
    body: updateWorkspaceSchema.omit({ workspaceId: true }),
  }),
  requireWorkspacePermission("workspace:update"),
  updateWorkspaceController,
);

router.get(
  "/:workspaceId/users",
  inputValidator({
    params: workspaceParamsSchema,
    query: getWorkspaceUsersSchema.omit({ workspaceId: true }),
  }),
  requireWorkspacePermission("user:view"),
  getWorkspaceUsersController,
);

router.get(
  "/:workspaceId/all-users",
  inputValidator({
    params: workspaceParamsSchema,
    query: getWorkspaceAllUsersSchema.omit({ workspaceId: true }),
  }),
  requireWorkspacePermission("issue:create"),
  getWorkspaceAllUsersController,
);

router.post(
  "/:workspaceId/leave",
  inputValidator({ params: workspaceParamsSchema }),
  requireWorkspacePermission("workspace:leave"),
  leaveWorkspaceController,
);

router.post(
  "/:workspaceId/remove",
  inputValidator({
    params: workspaceParamsSchema,
    body: removeUserFromWorkspaceSchema.omit({ workspaceId: true }),
  }),
  requireWorkspacePermission("user:remove"),
  removeUserFromWorkspaceController,
);

router.post(
  "/:workspaceId/invite",
  inputValidator({
    params: workspaceParamsSchema,
    body: inviteUserSchema.omit({ workspaceId: true }),
  }),
  requireWorkspacePermission("user:invite"),
  inviteUserController,
);

router.post(
  "/:workspaceId/invitations",
  inputValidator({
    params: workspaceParamsSchema,
    body: workspaceInvitationSchema.omit({ workspaceId: true }),
  }),
  workspaceInvitationController,
);

router.post(
  "/:workspaceId/change-role",
  inputValidator({
    params: workspaceParamsSchema,
    body: changeUserRoleSchema.omit({ workspaceId: true }),
  }),
  requireWorkspacePermission("user:change-role"),
  changeUserRoleController,
);

router.post(
  "/:workspaceId/transfer",
  inputValidator({
    params: workspaceParamsSchema,
    body: transferOwnershipSchema.omit({ workspaceId: true }),
  }),
  requireWorkspacePermission("workspace:transfer"),
  transferOwnershipController,
);

router.delete(
  "/:workspaceId",
  inputValidator({ params: workspaceParamsSchema }),
  requireWorkspacePermission("workspace:delete"),
  deleteWorkspaceController,
);

export default router;
