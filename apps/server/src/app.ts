import express from "express";
import type { Express, Request, Response } from "express";
import { checkIsServerShuttingDown } from "@middlewares/graceful-shutdown/graceful-shutdown.js";
import { globalErrorHandler } from "@middlewares/global-error/global-error.js";
import { sessionHandler } from "@middlewares/session/session.js";
import cookieParser from "cookie-parser";
import cors from "cors";
import { serverConfig } from "@/config.js";
import authRoutes from "@modules/auth/routes.js";
import userRoutes from "@modules/user/routes.js";
import boardRoutes from "@modules/board/routes.js";
import workspaceRoutes from "@modules/workspace/routes.js";
import sectionRoutes from "@modules/section/routes.js";
import issueRoutes from "@modules/issue/routes.js";
import commentRoutes from "@modules/comment/routes.js";
import { requireAuth, requireOnboarding } from "@middlewares/auth/auth.js";
import { getLogoPath } from "@/utils/logo/logo.js";

const app: Express = express();

app.use(
  cors({
    origin: serverConfig.CORS_ORIGIN,
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  }),
);

app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(checkIsServerShuttingDown);

app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({
    status: "healthy",
    timestamp: Date.now(),
  });
});

app.get("/logo", (_req: Request, res: Response) => {
  res.sendFile(getLogoPath(), (err) => {
    if (err) res.status(404).end();
  });
});

app.set("trust proxy", 1);
app.use(sessionHandler);

const { API_PREFIX } = serverConfig;

app.use(`${API_PREFIX}/auth`, authRoutes);

app.use(requireAuth);
app.use(`${API_PREFIX}/users`, userRoutes);

app.use(requireOnboarding);
app.use(`${API_PREFIX}/workspaces`, workspaceRoutes);

const WORKSPACE_PREFIX = `${API_PREFIX}/workspaces/:workspaceId`;
app.use(`${WORKSPACE_PREFIX}/boards`, boardRoutes);

app.use(`${WORKSPACE_PREFIX}/sections`, sectionRoutes);

app.use(`${WORKSPACE_PREFIX}/issues`, issueRoutes);

app.use(`${WORKSPACE_PREFIX}/comments`, commentRoutes);

app.use(globalErrorHandler);

export default app;
