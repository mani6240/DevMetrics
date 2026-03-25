import { Router } from "express";
import {
  getRepository,
  getRepositoryMetrics,
  getRepositoryRecommendations,
  listRepositories,
  updateRepositoryCuration
} from "../controllers/repository.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = Router();

router.use(authMiddleware);
router.get("/", listRepositories);
router.patch("/:repoId/curation", updateRepositoryCuration);
router.get("/:repoId", getRepository);
router.get("/:repoId/metrics", getRepositoryMetrics);
router.get("/:repoId/recommendations", getRepositoryRecommendations);

export default router;
