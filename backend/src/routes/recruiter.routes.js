import { Router } from "express";
import {
  createOutreachTemplate,
  createSavedSearch,
  deleteOutreachTemplate,
  deleteSavedSearch,
  getDeveloperProfile,
  getOutreachTemplates,
  getSavedDevelopers,
  getSavedSearches,
  removeSavedDeveloperProfile,
  saveDeveloperProfile,
  searchTalent,
  updateOutreachTemplate
} from "../controllers/recruiter.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { requireRole } from "../middleware/role.middleware.js";

const router = Router();

router.use(authMiddleware, requireRole("recruiter"));
router.get("/search", searchTalent);
router.get("/saved-searches", getSavedSearches);
router.post("/saved-searches", createSavedSearch);
router.delete("/saved-searches/:savedSearchId", deleteSavedSearch);
router.get("/outreach-templates", getOutreachTemplates);
router.post("/outreach-templates", createOutreachTemplate);
router.patch("/outreach-templates/:templateId", updateOutreachTemplate);
router.delete("/outreach-templates/:templateId", deleteOutreachTemplate);
router.get("/developers/:developerId", getDeveloperProfile);
router.post("/save/:developerId", saveDeveloperProfile);
router.delete("/save/:developerId", removeSavedDeveloperProfile);
router.get("/saved", getSavedDevelopers);

export default router;
