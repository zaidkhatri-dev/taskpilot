import { Router } from "express";
import {
  createIssueSchema,
  issueParamsSchema,
  assignIssueBodySchema,
  updateIssueSchema,
} from "@repo/validation/issue";
import { inputValidator } from "@/middlewares/input-validator.js";
import { requireWorkspacePermission } from "@/middlewares/auth.js";
import {
  createIssueController,
  getIssueController,
  assignIssueController,
  updateIssueController,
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

router.delete(
  "/:issueId",
  inputValidator({
    params: issueParamsSchema,
  }),
  requireWorkspacePermission("issue:delete"),
  deleteIssueController,
);

export default router;
