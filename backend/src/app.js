import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { getDbStatus } from "./config/db.js";
import { env } from "./config/env.js";
import { apiRateLimit } from "./middleware/rateLimit.middleware.js";
import { errorMiddleware } from "./middleware/error.middleware.js";
import analyticsRoutes from "./routes/analytics.routes.js";
import authRoutes from "./routes/auth.routes.js";
import chatRoutes from "./routes/chat.routes.js";
import feedbackRoutes from "./routes/feedback.routes.js";
import githubRoutes from "./routes/github.routes.js";
import leaderboardRoutes from "./routes/leaderboard.routes.js";
import notificationsRoutes from "./routes/notifications.routes.js";
import recruiterRoutes from "./routes/recruiter.routes.js";
import repositoriesRoutes from "./routes/repositories.routes.js";
import usersRoutes from "./routes/users.routes.js";

export const app = express();

const localhostOriginPattern = /^https?:\/\/(localhost|127\.0\.0\.1):\d+$/i;
const allowedOrigins = new Set([env.clientOrigin]);

const isAllowedOrigin = (origin) =>
  !origin || allowedOrigins.has(origin) || localhostOriginPattern.test(origin);

app.use(
  cors({
    origin(origin, callback) {
      if (isAllowedOrigin(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error(`Origin ${origin} is not allowed by CORS`));
    },
    credentials: true
  })
);
app.use(helmet());
app.use(morgan("dev"));
app.use(express.json());
app.use(cookieParser());
app.use(apiRateLimit);

// Serve uploaded files (local storage only)
app.use("/uploads", express.static("uploads"));

app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "DevMetrics API is running",
    health: "/api/health"
  });
});

app.get("/api/health", (_req, res) => {
  const db = getDbStatus();
  const isDbConnected = db.state === "connected";

  res.status(isDbConnected ? 200 : 503).json({
    success: isDbConnected,
    message: isDbConnected ? "DevMetrics API is running with MongoDB" : "DevMetrics API is running without MongoDB",
    db
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/github", githubRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/repositories", repositoriesRoutes);
app.use("/api/leaderboard", leaderboardRoutes);
app.use("/api/recruiter", recruiterRoutes);
app.use("/api/notifications", notificationsRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/feedback", feedbackRoutes);

app.use(errorMiddleware);
