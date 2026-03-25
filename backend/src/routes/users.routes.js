import { Router } from "express";
import { getMe, getPublicProfile, updateMe, updateVisibility, toggleRepositoryVisibility, uploadResume, getResume, deleteResume, evaluateResumeWithJobDescription, uploadProfilePicture, deleteProfilePicture } from "../controllers/user.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { uploadResume as uploadResumeMiddleware, uploadProfilePicture as uploadProfilePictureMiddleware } from "../middleware/upload.middleware.js";

const router = Router();

router.get("/me", authMiddleware, getMe);
router.patch("/me", authMiddleware, updateMe);
router.patch("/visibility", authMiddleware, updateVisibility);
router.patch("/repository/:repoId/visibility", authMiddleware, toggleRepositoryVisibility);

// Resume endpoints
router.post("/resume", authMiddleware, uploadResumeMiddleware.single("resume"), uploadResume);
router.get("/resume", authMiddleware, getResume);
router.delete("/resume", authMiddleware, deleteResume);
router.post("/resume/evaluate-job-description", authMiddleware, evaluateResumeWithJobDescription);

// Profile picture endpoints
router.post("/profile-picture", authMiddleware, uploadProfilePictureMiddleware.single("profilePicture"), uploadProfilePicture);
router.delete("/profile-picture", authMiddleware, deleteProfilePicture);

router.get("/:username/public-profile", getPublicProfile);

export default router;
