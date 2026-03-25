import { Router } from "express";
import { getGithubProfile, getRepositories, getSyncStatus, syncGithub } from "../controllers/github.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = Router();

router.use(authMiddleware);
router.post("/sync", syncGithub);
router.get("/sync/status", getSyncStatus);
router.get("/profile", getGithubProfile);
router.get("/repositories", getRepositories);

export default router;
