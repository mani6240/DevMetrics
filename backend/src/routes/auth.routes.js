import { Router } from "express";
import {
  getCurrentUser,
  googleAuth,
  googleCallback,
  githubAuth,
  githubCallback,
  githubConnectUrl,
  login,
  logout,
  register
} from "../controllers/auth.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.get("/github", githubAuth);
router.get("/github/callback", githubCallback);
router.get("/google", googleAuth);
router.get("/google/callback", googleCallback);
router.post("/github/connect-url", authMiddleware, githubConnectUrl);
router.get("/me", authMiddleware, getCurrentUser);
router.post("/logout", logout);

export default router;
