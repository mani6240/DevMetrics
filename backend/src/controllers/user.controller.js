import { User } from "../models/User.js";
import { buildProfileSummary } from "../services/analytics/profileSummary.service.js";
import { fail, ok } from "../utils/response.js";
import { uploadFile, deleteFile } from "../config/storage.js";
import { parseResume } from "../services/resume/resumeParser.service.js";
import { evaluateResumeATS } from "../services/resume/atsEvaluation.service.js";

const AVAILABILITY_VALUES = ["open", "interviewing", "not-looking", ""];
const CAREER_GOAL_VALUES = ["frontend", "backend", "full-stack", "data", "devops", "mobile", ""];
const PROFILE_UPDATE_FIELDS = [
  "name",
  "bio",
  "headline",
  "availabilityStatus",
  "careerGoal",
  "preferredRole",
  "yearsOfExperience",
  "company",
  "location",
  "blog",
  "portfolioUrl",
  "linkedinUrl",
  "resumeUrl"
];

const pickProfileUpdates = (body = {}) =>
  PROFILE_UPDATE_FIELDS.reduce((updates, field) => {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      updates[field] = body[field];
    }
    return updates;
  }, {});

export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select("-githubAccessToken");
    ok(res, user);
  } catch (error) {
    next(error);
  }
};

export const updateMe = async (req, res, next) => {
  try {
    const updates = pickProfileUpdates(req.body);

    if (Object.prototype.hasOwnProperty.call(updates, "availabilityStatus")) {
      updates.availabilityStatus = AVAILABILITY_VALUES.includes(updates.availabilityStatus)
        ? updates.availabilityStatus
        : "";
    }

    if (Object.prototype.hasOwnProperty.call(updates, "careerGoal")) {
      updates.careerGoal = CAREER_GOAL_VALUES.includes(updates.careerGoal) ? updates.careerGoal : "";
    }

    if (Object.prototype.hasOwnProperty.call(updates, "yearsOfExperience")) {
      const parsedYears = Number(updates.yearsOfExperience);
      updates.yearsOfExperience = Number.isFinite(parsedYears) ? Math.max(0, Math.min(50, parsedYears)) : 0;
    }

    ["name", "bio", "headline", "careerGoal", "preferredRole", "company", "location", "blog", "portfolioUrl", "linkedinUrl", "resumeUrl"].forEach(
      (field) => {
        if (typeof updates[field] === "string") {
          updates[field] = updates[field].trim();
        }
      }
    );

    if (!Object.keys(updates).length) {
      return fail(res, 400, "No supported profile fields were provided.");
    }

    const user = await User.findByIdAndUpdate(req.user.id, updates, {
      new: true
    }).select("-githubAccessToken");

    ok(res, user, "Profile updated");
  } catch (error) {
    next(error);
  }
};

export const updateVisibility = async (req, res, next) => {
  try {
    const currentUser = await User.findById(req.user.id).select("visibility");
    if (!currentUser) {
      return fail(res, 404, "User not found");
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      {
        visibility: {
          ...(currentUser.visibility?.toObject?.() || currentUser.visibility || {}),
          ...req.body
        }
      },
      { new: true }
    ).select("-githubAccessToken");

    ok(res, user, "Visibility updated");
  } catch (error) {
    next(error);
  }
};

export const getPublicProfile = async (req, res, next) => {
  try {
    const summary = await buildProfileSummary({
      username: req.params.username,
      publicOnly: true
    });

    ok(res, summary);
  } catch (error) {
    next(error);
  }
};

export const toggleRepositoryVisibility = async (req, res, next) => {
  try {
    const { repoId } = req.params;
    const { hidden } = req.body;

    if (typeof hidden !== "boolean") {
      return fail(res, 400, "Please provide a boolean 'hidden' value");
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return fail(res, 404, "User not found");
    }

    const repoIdObj = req.params.repoId; // MongoDB ObjectId as string
    const isCurrentlyHidden = user.hiddenRepositories?.includes(repoIdObj);

    if (hidden && !isCurrentlyHidden) {
      // Hide the repository
      user.hiddenRepositories = [...(user.hiddenRepositories || []), repoIdObj];
    } else if (!hidden && isCurrentlyHidden) {
      // Show the repository
      user.hiddenRepositories = (user.hiddenRepositories || []).filter((id) => id.toString() !== repoIdObj);
    }

    await user.save();
    ok(res, { hidden, repoId }, "Repository visibility updated");
  } catch (error) {
    next(error);
  }
};

/**
 * Upload resume with ATS evaluation
 */
export const uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return fail(res, 400, "No file uploaded");
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return fail(res, 404, "User not found");
    }

    // Delete old resume if exists
    if (user.resume?.fileKey) {
      try {
        await deleteFile(user.resume.fileKey);
      } catch (error) {
        console.error("Error deleting old resume:", error);
      }
    }

    // Upload file to storage
    const uploadResult = await uploadFile(req.file, req.user.id);

    // Parse resume
    const parsedResume = await parseResume(req.file);

    // Evaluate with ATS
    const atsEvaluation = evaluateResumeATS(parsedResume.rawText);

    // Update user resume data
    user.resume = {
      fileKey: uploadResult.fileKey,
      fileName: uploadResult.fileName,
      url: uploadResult.url,
      storage: uploadResult.storage,
      uploadedAt: new Date(),
      atsScore: {
        overall: atsEvaluation.overallScore,
        skills: atsEvaluation.skillsScore.score,
        softSkills: atsEvaluation.softSkillsScore.score,
        keywordMatch: atsEvaluation.keywordMatch.score,
        experience: atsEvaluation.experienceLevel.level,
        lastEvaluatedAt: new Date(),
      },
      parsedData: {
        wordCount: parsedResume.wordCount,
        characterCount: parsedResume.characterCount,
        softSkills: atsEvaluation.softSkillsScore.skills,
        hardSkills: Object.values(atsEvaluation.skillsScore.topSkills).flat(),
      },
    };

    await user.save();

    ok(res, {
      resume: user.resume,
      atsEvaluation,
    }, "Resume uploaded and evaluated successfully");
  } catch (error) {
    next(error);
  }
};

/**
 * Get resume with ATS evaluation
 */
export const getResume = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user || !user.resume?.fileKey) {
      return fail(res, 404, "Resume not found");
    }

    ok(res, {
      resume: user.resume,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete resume
 */
export const deleteResume = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user || !user.resume?.fileKey) {
      return fail(res, 404, "Resume not found");
    }

    // Delete from storage
    try {
      await deleteFile(user.resume.fileKey);
    } catch (error) {
      console.error("Error deleting file:", error);
    }

    // Update user document
    user.resume = {};
    await user.save();

    ok(res, {}, "Resume deleted successfully");
  } catch (error) {
    next(error);
  }
};

/**
 * Re-evaluate resume with job description (for keyword matching)
 */
export const evaluateResumeWithJobDescription = async (req, res, next) => {
  try {
    const { jobDescription } = req.body;

    if (!jobDescription) {
      return fail(res, 400, "Job description is required");
    }

    const user = await User.findById(req.user.id).select("+resume.parsedData.extractedText");
    if (!user || !user.resume?.fileKey) {
      return fail(res, 404, "Resume not found");
    }

    // Re-evaluate with job description
    const atsEvaluation = evaluateResumeATS(user.resume.parsedData.extractedText || "", jobDescription);

    // Update keyword match score
    user.resume.atsScore.keywordMatch = atsEvaluation.keywordMatch.score;
    user.resume.atsScore.lastEvaluatedAt = new Date();

    await user.save();

    ok(res, {
      atsEvaluation,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Upload profile picture
 */
export const uploadProfilePicture = async (req, res, next) => {
  try {
    if (!req.file) {
      return fail(res, 400, "No image file uploaded");
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return fail(res, 404, "User not found");
    }

    // Upload file to storage
    const uploadResult = await uploadFile(req.file, req.user.id, "profile-pictures");

    // Update user avatar URL
    user.avatarUrl = uploadResult.url;
    await user.save();

    ok(res, {
      avatarUrl: user.avatarUrl,
    }, "Profile picture uploaded successfully");
  } catch (error) {
    next(error);
  }
};

/**
 * Delete profile picture
 */
export const deleteProfilePicture = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return fail(res, 404, "User not found");
    }

    // Reset avatar URL to empty
    user.avatarUrl = "";
    await user.save();

    ok(res, {}, "Profile picture deleted successfully");
  } catch (error) {
    next(error);
  }
};
