import { Router } from "express";
import { getLeaderboard, getMyRank, getTopLeaderboard } from "../controllers/leaderboard.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/", getLeaderboard);
router.get("/top", getTopLeaderboard);
router.get("/me", authMiddleware, getMyRank);

export default router;
