import http from "http";
import { Server } from "socket.io";
import { app } from "./app.js";
import { connectDb, getMongoConnectionTarget } from "./config/db.js";
import { env, getGithubOAuthConfigError, getGoogleOAuthConfigError } from "./config/env.js";
import { startGithubSyncJob } from "./jobs/syncGithub.job.js";
import { startLeaderboardRefreshJob } from "./jobs/refreshLeaderboard.job.js";
import { startMetricsRecomputeJob } from "./jobs/recomputeMetrics.job.js";
import { initializeSocket } from "./config/socket.js";

const startServer = () =>
  new Promise((resolve, reject) => {
    const httpServer = http.createServer(app);
    
    // Initialize Socket.io
    const io = new Server(httpServer, {
      cors: {
        origin: env.clientOrigin,
        credentials: true
      }
    });

    initializeSocket(io);

    const server = httpServer.listen(env.port, () => {
      console.log(`DevMetrics API listening on port ${env.port}`);
      resolve(server);
    });

    server.on("error", (error) => {
      if (error.code === "EADDRINUSE") {
        reject(new Error(`Port ${env.port} is already in use. Stop the other process or change PORT in backend/.env.`));
        return;
      }

      reject(error);
    });
  });

const start = async () => {
  try {
    try {
      await connectDb();
    } catch (error) {
      const target = getMongoConnectionTarget();
      console.warn("MongoDB connection failed. Starting API in degraded mode.");
      console.warn(
        `Mongo target: protocol=${target.protocol || "unknown"} host=${target.host || "unknown"} database=${target.database || "unknown"}`
      );
      console.warn(error.message);
    }

    startGithubSyncJob();
    startLeaderboardRefreshJob();
    startMetricsRecomputeJob();

    const githubConfigError = getGithubOAuthConfigError();
    if (githubConfigError) {
      console.warn(githubConfigError);
      console.warn(
        "Create a GitHub OAuth app, then set GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, and GITHUB_REDIRECT_URI before using GitHub connect."
      );
    }

    const googleConfigError = getGoogleOAuthConfigError();
    if (googleConfigError) {
      console.warn(googleConfigError);
      console.warn(
        "Create a Google OAuth client, then set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and GOOGLE_REDIRECT_URI before using recruiter Google sign-in."
      );
    }

    await startServer();
  } catch (error) {
    console.error("Failed to start server", error);
    process.exit(1);
  }
};

start();
