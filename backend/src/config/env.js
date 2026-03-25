import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envPath = path.resolve(__dirname, "../../.env");
const defaultClientUrl = "http://localhost:5173";

dotenv.config({ path: envPath });

const toClientOrigin = (value, fallback = defaultClientUrl) => {
  try {
    return new URL(value).origin;
  } catch {
    return new URL(fallback).origin;
  }
};

const clientUrl = process.env.CLIENT_URL || defaultClientUrl;

export const env = {
  port: process.env.PORT || 5000,
  mongodbUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/devmetrics",
  mongodbServerSelectionTimeoutMs: Number(process.env.MONGODB_SERVER_SELECTION_TIMEOUT_MS || 5000),
  clientUrl,
  clientOrigin: toClientOrigin(clientUrl),
  jwtSecret: process.env.JWT_SECRET || "devmetrics-secret",
  githubClientId: process.env.GITHUB_CLIENT_ID || "",
  githubClientSecret: process.env.GITHUB_CLIENT_SECRET || "",
  githubRedirectUri: process.env.GITHUB_REDIRECT_URI || "",
  googleClientId: process.env.GOOGLE_CLIENT_ID || "",
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
  googleRedirectUri: process.env.GOOGLE_REDIRECT_URI || ""
};

const isPlaceholderGithubValue = (value = "") =>
  !value || value.startsWith("your-") || value.includes("your_real_");

const isPlaceholderGoogleValue = (value = "") =>
  !value || value.startsWith("your-") || value.includes("your_real_");

export const getGithubOAuthConfigError = () => {
  if (
    isPlaceholderGithubValue(env.githubClientId) ||
    isPlaceholderGithubValue(env.githubClientSecret) ||
    !env.githubRedirectUri
  ) {
    return "GitHub OAuth is not configured. Add a real GitHub client ID, client secret, and callback URL in backend/.env.";
  }

  return null;
};

export const getGoogleOAuthConfigError = () => {
  if (
    isPlaceholderGoogleValue(env.googleClientId) ||
    isPlaceholderGoogleValue(env.googleClientSecret) ||
    !env.googleRedirectUri
  ) {
    return "Google OAuth is not configured. Add a real Google client ID, client secret, and callback URL in backend/.env.";
  }

  return null;
};
