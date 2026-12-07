import { Router } from "express";
import { createIssueSchema, issueParamsSchema } from "@repo/validation/issue";
import { inputValidator } from "@/middlewares/input-validator.js";
import { requireWorkspacePermission } from "@/middlewares/auth.js";
import { createIssueController, getIssueController } from "./controller.js";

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

export default router;
