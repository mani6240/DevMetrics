import { Router } from "express";
import {
  getContributionHeatmap,
  getDashboardAnalytics,
  getLanguageUsage,
  getProfileSummary,
  getRepoQuality,
  getRepoQualityById,
  getSkillGrowth,
  getAchievements
} from "../controllers/analytics.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = Router();

router.use(authMiddleware);
router.get("/dashboard", getDashboardAnalytics);
router.get("/profile-summary", getProfileSummary);
router.get("/achievements", getAchievements);
router.get("/skill-growth", getSkillGrowth);
router.get("/language-usage", getLanguageUsage);
router.get("/contribution-heatmap", getContributionHeatmap);
router.get("/repo-quality", getRepoQuality);
router.get("/repo-quality/:repoId", getRepoQualityById);

export default router;
