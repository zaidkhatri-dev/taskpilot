import { Router } from "express";
import {
  createIssueSchema,
  issueParamsSchema,
  assignIssueBodySchema,
  updateIssueSchema,
  getIssueCommentsSchema,
  moveIssueBodySchema,
} from "@repo/validation/issue";
import { inputValidator } from "@/middlewares/input-validator/input-validator.js";
import { requireWorkspacePermission } from "@/middlewares/auth/auth.js";
import {
  createIssueController,
  getIssueController,
  assignIssueController,
  updateIssueController,
  moveIssueController,
  getIssueCommentsController,
  deleteIssueController,
} from "./controller.js";

const router: Router = Router({ mergeParams: true });

router.get(
  "/:issueId",
  inputValidator({
    params: issueParamsSchema,
  }),
  requireWorkspacePermission("issue:view"),
  getIssueController,
);

router.post(
  "/",
  inputValidator({
    params: issueParamsSchema.pick({ workspaceId: true }),
    body: createIssueSchema.omit({ workspaceId: true }),
  }),
  requireWorkspacePermission("issue:create"),
  createIssueController,
);

router.post(
  "/:issueId/assignment",
  inputValidator({
    params: issueParamsSchema,
    body: assignIssueBodySchema,
  }),
  requireWorkspacePermission("issue:assign"),
  assignIssueController,
);

router.patch(
  "/:issueId",
  inputValidator({
    params: issueParamsSchema,
    body: updateIssueSchema.omit({ workspaceId: true, issueId: true }),
  }),
  requireWorkspacePermission("issue:update"),
  updateIssueController,
);

router.post(
  "/:issueId/move",
  inputValidator({
    params: issueParamsSchema,
    body: moveIssueBodySchema,
  }),
  requireWorkspacePermission("issue:update"),
  moveIssueController,
);

router.get(
  "/:issueId/comments",
  inputValidator({
    params: issueParamsSchema,
    query: getIssueCommentsSchema.pick({ cursor: true, limit: true }),
  }),
  requireWorkspacePermission("comment:view"),
  getIssueCommentsController,
);

router.delete(
  "/:issueId",
  inputValidator({
    params: issueParamsSchema,
  }),
  requireWorkspacePermission("issue:delete"),
  deleteIssueController,
);

export default router;
