import { OutreachTemplate } from "../models/OutreachTemplate.js";
import { Repository } from "../models/Repository.js";
import { RecruiterSavedSearch } from "../models/RecruiterSavedSearch.js";
import { SavedProfile } from "../models/SavedProfile.js";
import { User } from "../models/User.js";
import { createNotification } from "../services/notifications/notification.service.js";
import { searchDevelopers, normalizeRecruiterFilters } from "../services/recruiter/talentSearch.service.js";
import { fail, ok } from "../utils/response.js";

const mapSavedSearch = (savedSearch) => ({
  id: savedSearch._id,
  name: savedSearch.name,
  filters: normalizeRecruiterFilters(savedSearch.filters || {}),
  updatedAt: savedSearch.updatedAt
});

const mapOutreachTemplate = (template) => ({
  id: template._id,
  title: template.title,
  subject: template.subject || "",
  body: template.body,
  updatedAt: template.updatedAt
});

const mapPortfolioSignals = (repositories = []) => {
  const portfolioSignals = new Map();

  repositories.forEach((repo) => {
    const userId = String(repo.userId);
    const existing = portfolioSignals.get(userId) || {
      repoCount: 0,
      liveDemoCount: 0,
      bestRepoQuality: 0
    };

    existing.repoCount += 1;
    if (repo.demoUrl || repo.homepageUrl) {
      existing.liveDemoCount += 1;
    }
    existing.bestRepoQuality = Math.max(existing.bestRepoQuality, Number(repo.qualityScore || 0));

    portfolioSignals.set(userId, existing);
  });

  return portfolioSignals;
};

const mapRecruiterDeveloper = (developer, savedProfileMap, portfolioSignalsMap) => {
  const savedProfile = savedProfileMap.get(String(developer._id));
  const portfolioSignals = portfolioSignalsMap.get(String(developer._id)) || {
    repoCount: 0,
    liveDemoCount: 0,
    bestRepoQuality: 0
  };

  return {
    id: developer._id,
    username: developer.username,
    name: developer.name || developer.username,
    avatarUrl: developer.avatarUrl || null,
    bio: developer.bio || "",
    headline: developer.headline || "",
    company: developer.company || "",
    location: developer.location || "",
    availabilityStatus: developer.availabilityStatus || "",
    preferredRole: developer.preferredRole || developer.skillProfile?.primaryRole || "Developer",
    yearsOfExperience: developer.yearsOfExperience || 0,
    portfolioUrl: developer.portfolioUrl || "",
    linkedinUrl: developer.linkedinUrl || "",
    resumeUrl: developer.resumeUrl || "",
    publicRepos: developer.publicRepos || 0,
    lastGithubSyncAt: developer.lastGithubSyncAt || null,
    metrics: {
      developerScore: developer.stats?.developerScore || 0,
      consistencyScore: developer.stats?.consistencyScore || 0,
      momentum: developer.stats?.momentum || 0,
      recruiterReadiness: developer.skillProfile?.recruiterReadiness || 0,
      primaryRole: developer.skillProfile?.primaryRole || "Developer",
      skillStatus: developer.skillProfile?.skillStatus || "Foundational"
    },
    topSkills: (developer.skillProfile?.topSkills || []).slice(0, 3),
    portfolio: portfolioSignals,
    savedState: savedProfile
      ? {
          id: savedProfile._id,
          stage: savedProfile.stage,
          note: savedProfile.note || "",
          updatedAt: savedProfile.updatedAt
        }
      : null
  };
};

const loadRecruiterDecorations = async (recruiterId, developers = []) => {
  const developerIds = developers.map((developer) => developer._id);
  const [savedProfiles, repositories] = await Promise.all([
    SavedProfile.find({ recruiterId, developerId: { $in: developerIds } }),
    Repository.find({ userId: { $in: developerIds } }).select("userId qualityScore demoUrl homepageUrl")
  ]);

  const savedProfileMap = new Map(savedProfiles.map((profile) => [String(profile.developerId), profile]));
  const portfolioSignalsMap = mapPortfolioSignals(repositories);

  return developers.map((developer) => mapRecruiterDeveloper(developer, savedProfileMap, portfolioSignalsMap));
};

export const searchTalent = async (req, res, next) => {
  try {
    const normalizedFilters = normalizeRecruiterFilters(req.query);
    const developers = await searchDevelopers(normalizedFilters);
    let result = await loadRecruiterDecorations(req.user.id, developers);

    if (normalizedFilters.hasDemo) {
      result = result.filter((developer) => Number(developer.portfolio?.liveDemoCount || 0) > 0);
    }

    ok(res, result);
  } catch (error) {
    next(error);
  }
};

export const getDeveloperProfile = async (req, res, next) => {
  try {
    const developer = await User.findOne({
      _id: req.params.developerId,
      role: "developer",
      "visibility.profilePublic": true
    }).select("-githubAccessToken");

    ok(res, developer);
  } catch (error) {
    next(error);
  }
};

export const saveDeveloperProfile = async (req, res, next) => {
  try {
    const stage = ["saved", "shortlisted", "interview", "offer", "archived"].includes(req.body?.stage)
      ? req.body.stage
      : "saved";
    const existingSavedProfile = await SavedProfile.findOne({
      recruiterId: req.user.id,
      developerId: req.params.developerId
    });
    const previousStage = existingSavedProfile?.stage || null;

    const saved = await SavedProfile.findOneAndUpdate(
      {
        recruiterId: req.user.id,
        developerId: req.params.developerId
      },
      {
        recruiterId: req.user.id,
        developerId: req.params.developerId,
        stage,
        note: req.body?.note || ""
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true
      }
    );

    if (stage === "shortlisted" && previousStage !== "shortlisted") {
      const recruiter = await User.findById(req.user.id).select("name username");

      await createNotification({
        userId: req.params.developerId,
        type: "shortlisted",
        title: "You were shortlisted",
        message: `${recruiter?.name || recruiter?.username || "A recruiter"} shortlisted your profile for further review.`,
        meta: {
          recruiterId: req.user.id,
          recruiterName: recruiter?.name || "",
          recruiterUsername: recruiter?.username || "",
          stage: "shortlisted"
        }
      });
    }

    ok(res, saved, "Developer saved");
  } catch (error) {
    next(error);
  }
};

export const removeSavedDeveloperProfile = async (req, res, next) => {
  try {
    await SavedProfile.findOneAndDelete({
      recruiterId: req.user.id,
      developerId: req.params.developerId
    });

    ok(res, null, "Saved developer removed");
  } catch (error) {
    next(error);
  }
};

export const getSavedDevelopers = async (req, res, next) => {
  try {
    const savedProfiles = await SavedProfile.find({ recruiterId: req.user.id })
      .sort({ updatedAt: -1 })
      .populate(
        "developerId",
        "username name avatarUrl bio headline company location availabilityStatus preferredRole yearsOfExperience portfolioUrl linkedinUrl resumeUrl publicRepos lastGithubSyncAt stats skillProfile"
      );

    const developerIds = savedProfiles
      .map((savedProfile) => savedProfile.developerId?._id)
      .filter(Boolean);
    const repositories = await Repository.find({ userId: { $in: developerIds } }).select("userId qualityScore demoUrl homepageUrl");
    const portfolioSignalsMap = mapPortfolioSignals(repositories);

    ok(
      res,
      savedProfiles
        .filter((savedProfile) => savedProfile.developerId)
        .map((savedProfile) =>
          mapRecruiterDeveloper(
            savedProfile.developerId,
            new Map([[String(savedProfile.developerId._id), savedProfile]]),
            portfolioSignalsMap
          )
        )
    );
  } catch (error) {
    next(error);
  }
};

export const getSavedSearches = async (req, res, next) => {
  try {
    const savedSearches = await RecruiterSavedSearch.find({ recruiterId: req.user.id }).sort({ updatedAt: -1 });
    ok(res, savedSearches.map(mapSavedSearch));
  } catch (error) {
    next(error);
  }
};

export const createSavedSearch = async (req, res, next) => {
  try {
    const name = req.body?.name?.trim();

    if (!name) {
      return fail(res, 400, "Saved search name is required.");
    }

    const savedSearch = await RecruiterSavedSearch.create({
      recruiterId: req.user.id,
      name,
      filters: normalizeRecruiterFilters(req.body?.filters || {})
    });

    ok(res, mapSavedSearch(savedSearch), "Saved search created");
  } catch (error) {
    next(error);
  }
};

export const deleteSavedSearch = async (req, res, next) => {
  try {
    await RecruiterSavedSearch.findOneAndDelete({ _id: req.params.savedSearchId, recruiterId: req.user.id });
    ok(res, null, "Saved search removed");
  } catch (error) {
    next(error);
  }
};

export const getOutreachTemplates = async (req, res, next) => {
  try {
    const templates = await OutreachTemplate.find({ recruiterId: req.user.id }).sort({ updatedAt: -1 });
    ok(res, templates.map(mapOutreachTemplate));
  } catch (error) {
    next(error);
  }
};

export const createOutreachTemplate = async (req, res, next) => {
  try {
    const title = req.body?.title?.trim();
    const subject = req.body?.subject?.trim() || "";
    const body = req.body?.body?.trim();

    if (!title || !body) {
      return fail(res, 400, "Template title and body are required.");
    }

    const template = await OutreachTemplate.create({
      recruiterId: req.user.id,
      title,
      subject,
      body
    });

    ok(res, mapOutreachTemplate(template), "Outreach template created");
  } catch (error) {
    next(error);
  }
};

export const updateOutreachTemplate = async (req, res, next) => {
  try {
    const title = req.body?.title?.trim();
    const subject = req.body?.subject?.trim() || "";
    const body = req.body?.body?.trim();

    if (!title || !body) {
      return fail(res, 400, "Template title and body are required.");
    }

    const template = await OutreachTemplate.findOneAndUpdate(
      { _id: req.params.templateId, recruiterId: req.user.id },
      { title, subject, body },
      { new: true }
    );

    if (!template) {
      return fail(res, 404, "Outreach template not found.");
    }

    ok(res, mapOutreachTemplate(template), "Outreach template updated");
  } catch (error) {
    next(error);
  }
};

export const deleteOutreachTemplate = async (req, res, next) => {
  try {
    await OutreachTemplate.findOneAndDelete({ _id: req.params.templateId, recruiterId: req.user.id });
    ok(res, null, "Outreach template removed");
  } catch (error) {
    next(error);
  }
};
