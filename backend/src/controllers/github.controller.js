import { User } from "../models/User.js";
import { Repository } from "../models/Repository.js";
import { SyncLog } from "../models/SyncLog.js";
import { syncGithubData } from "../services/github/githubSync.service.js";
import { ok } from "../utils/response.js";

export const syncGithub = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    const result = await syncGithubData(user._id, user.githubAccessToken);
    ok(res, result, "GitHub sync completed");
  } catch (error) {
    next(error);
  }
};

export const getGithubProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select("-githubAccessToken");
    ok(res, user);
  } catch (error) {
    next(error);
  }
};

export const getRepositories = async (req, res, next) => {
  try {
    const repos = await Repository.find({ userId: req.user.id }).sort({ qualityScore: -1 });
    ok(res, repos);
  } catch (error) {
    next(error);
  }
};

export const getSyncStatus = async (req, res, next) => {
  try {
    const latest = await SyncLog.findOne({ userId: req.user.id }).sort({ createdAt: -1 });
    ok(res, latest);
  } catch (error) {
    next(error);
  }
};
