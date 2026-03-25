import { Router } from "express";
import {
  createDeveloperFeedback,
  createDeveloperToDeveloperFeedback,
  createRecruiterFeedback,
  getFeedbackContacts,
  getFeedbackThread,
  getFeedbackThreads,
  markFeedbackThreadRead,
  replyToFeedbackThread
} from "../controllers/feedback.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { requireRole } from "../middleware/role.middleware.js";

const router = Router();

router.use(authMiddleware);
router.get("/", getFeedbackThreads);
router.get("/contacts", getFeedbackContacts);
router.post("/developer/:recruiterId", requireRole("developer"), createDeveloperFeedback);
router.post("/developer-to-developer/:developerId", requireRole("developer"), createDeveloperToDeveloperFeedback);
router.post("/recruiter/:developerId", requireRole("recruiter"), createRecruiterFeedback);
router.get("/:threadId", getFeedbackThread);
router.post("/:threadId/reply", requireRole("recruiter", "developer"), replyToFeedbackThread);
router.patch("/:threadId/read", requireRole("recruiter", "developer"), markFeedbackThreadRead);

export default router;
