import { Repository } from "../models/Repository.js";
import { RepoMetric } from "../models/RepoMetric.js";
import { recomputeUserGithubAnalytics } from "../services/github/githubAnalytics.service.js";
import { fail, ok } from "../utils/response.js";

export const listRepositories = async (req, res, next) => {
  try {
    const repos = await Repository.find({ userId: req.user.id }).sort({
      showOnProfile: -1,
      isPinned: -1,
      pinnedAt: -1,
      qualityScore: -1,
      updatedAt: -1
    });
    ok(res, repos);
  } catch (error) {
    next(error);
  }
};

export const getRepository = async (req, res, next) => {
  try {
    const repo = await Repository.findOne({ _id: req.params.repoId, userId: req.user.id });
    ok(res, repo);
  } catch (error) {
    next(error);
  }
};

export const getRepositoryMetrics = async (req, res, next) => {
  try {
    const metrics = await RepoMetric.find({ repositoryId: req.params.repoId }).sort({ date: 1 });
    ok(res, metrics);
  } catch (error) {
    next(error);
  }
};

export const getRepositoryRecommendations = async (req, res, next) => {
  try {
    const repo = await Repository.findOne({ _id: req.params.repoId, userId: req.user.id });
    const recommendations = [];

    if (!repo?.hasReadme) recommendations.push("Add a detailed README for better documentation coverage.");
    if (!repo?.hasLicense) recommendations.push("Add a license file to improve open-source readiness.");
    if ((repo?.contributorCount || 0) < 2) recommendations.push("Increase collaboration signals with more contributors or PR activity.");
    if ((repo?.qualityScore || 0) < 70) recommendations.push("Improve structure, activity, and reliability indicators to raise the repository score.");

    ok(res, recommendations);
  } catch (error) {
    next(error);
  }
};

export const updateRepositoryCuration = async (req, res, next) => {
  try {
    const repo = await Repository.findOne({ _id: req.params.repoId, userId: req.user.id });

    if (!repo) {
      return fail(res, 404, "Repository not found.");
    }

    const hasPinnedUpdate = typeof req.body?.isPinned === "boolean";
    const hasVisibilityUpdate = typeof req.body?.showOnProfile === "boolean";
    const hasAnalysisUpdate = typeof req.body?.includeInAnalysis === "boolean";

    if (!hasPinnedUpdate && !hasVisibilityUpdate && !hasAnalysisUpdate) {
      return fail(res, 400, "Provide isPinned, showOnProfile, or includeInAnalysis to update repository curation.");
    }

    let nextShowOnProfile = hasVisibilityUpdate ? req.body.showOnProfile : repo.showOnProfile !== false;
    let nextIsPinned = hasPinnedUpdate ? req.body.isPinned : Boolean(repo.isPinned);
    const nextIncludeInAnalysis = hasAnalysisUpdate ? req.body.includeInAnalysis : repo.includeInAnalysis !== false;

    if (!nextShowOnProfile) {
      nextIsPinned = false;
    }

    if (nextIsPinned) {
      nextShowOnProfile = true;
    }

    if (nextIsPinned && !repo.isPinned) {
      const pinnedCount = await Repository.countDocuments({
        userId: req.user.id,
        isPinned: true,
        _id: { $ne: repo._id }
      });

      if (pinnedCount >= 3) {
        return fail(res, 400, "You can pin up to 3 repositories at a time.");
      }
    }

    repo.showOnProfile = nextShowOnProfile;
    repo.isPinned = nextIsPinned;
    repo.includeInAnalysis = nextIncludeInAnalysis;
    repo.pinnedAt = nextIsPinned ? repo.pinnedAt || new Date() : null;
    repo.curationUpdatedAt = new Date();
    repo.analysisUpdatedAt = hasAnalysisUpdate ? new Date() : repo.analysisUpdatedAt;

    await repo.save();
    const repositories = await Repository.find({ userId: req.user.id }).lean();
    await recomputeUserGithubAnalytics({
      userId: req.user.id,
      repositories
    });

    ok(res, repo, "Repository curation updated");
  } catch (error) {
    next(error);
  }
};
