import { Router } from "express";
import {
  createSectionController,
  updateSectionController,
  deleteSectionController,
  moveSectionController,
} from "./controller.js";
import { inputValidator } from "@/middlewares/input-validator.js";
import {
  createSectionSchema,
  sectionParamsSchema,
  updateSectionSchema,
  moveSectionSchema,
} from "@repo/validation/section";
import { requireWorkspacePermission } from "@/middlewares/auth.js";

const router: Router = Router({ mergeParams: true });

router.post(
  "/",
  inputValidator({
    body: createSectionSchema.omit({ workspaceId: true }),
    params: sectionParamsSchema.pick({ workspaceId: true }),
  }),
  requireWorkspacePermission("section:create"),
  createSectionController,
);

router.patch(
  "/:sectionId",
  inputValidator({
    params: sectionParamsSchema,
    body: updateSectionSchema.pick({ title: true }),
  }),
  requireWorkspacePermission("section:update"),
  updateSectionController,
);

router.post(
  "/:sectionId/move",
  inputValidator({
    params: sectionParamsSchema,
    body: moveSectionSchema.pick({
      beforeSectionId: true,
      afterSectionId: true,
    }),
  }),
  requireWorkspacePermission("section:update"),
  moveSectionController,
);

router.delete(
  "/:sectionId",
  inputValidator({ params: sectionParamsSchema }),
  requireWorkspacePermission("section:delete"),
  deleteSectionController,
);

export default router;
