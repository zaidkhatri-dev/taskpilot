import { inputValidator } from "@/middlewares/input-validator/input-validator.js";
import {
  generateMagicLinkSchema,
  verifyMagicLinkSchema,
} from "@repo/validation/auth";
import { Router } from "express";
import {
  generateMagicLinkController,
  sessionController,
  verifyMagicLinkController,
  logoutController,
  generateWSTokenController,
} from "./controller.js";
import { emailRateLimiter } from "@/middlewares/email-rate-limiter/email-rate-limiter.js";
import {
  requireGuest,
  requireAuth,
  requireOnboarding,
} from "@/middlewares/auth/auth.js";

const router: Router = Router();

router.post(
  "/link/generate",
  inputValidator({
    body: generateMagicLinkSchema,
  }),
  requireGuest,
  emailRateLimiter,
  generateMagicLinkController,
);

router.post(
  "/link/verify",
  inputValidator({
    body: verifyMagicLinkSchema,
  }),
  verifyMagicLinkController,
);

router.use(requireAuth);

router.get("/session", sessionController);

router.use(requireOnboarding);

router.post("/logout", logoutController);

router.post("/ws/token", generateWSTokenController);

export default router;
