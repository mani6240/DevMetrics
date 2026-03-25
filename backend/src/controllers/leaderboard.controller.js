import { User } from "../models/User.js";
import { ok } from "../utils/response.js";

const formatMomentum = (value = 0) => `${value >= 0 ? "+" : ""}${value}`;

const mapLeaderboardRow = (developer) => ({
  username: developer.username,
  name: developer.name || developer.username,
  avatarUrl: developer.avatarUrl || null,
  score: developer.stats?.developerScore || 0,
  consistency: developer.stats?.consistencyScore || 0,
  momentum: formatMomentum(developer.stats?.momentum || 0),
  repos: developer.publicRepos || 0,
  stack: developer.skillProfile?.primaryRole || "Developer",
  skillStatus: developer.skillProfile?.skillStatus || "Foundational",
  recruiterReadiness: developer.skillProfile?.recruiterReadiness || 0,
  topSkills: (developer.skillProfile?.topSkills || []).slice(0, 2).map((skill) => ({
    name: skill.name,
    level: skill.level
  }))
});

export const getLeaderboard = async (_req, res, next) => {
  try {
    const developers = await User.find({
      role: "developer",
      "visibility.showLeaderboard": true
    })
      .select("username name avatarUrl publicRepos stats skillProfile")
      .sort({ "stats.developerScore": -1 })
      .limit(50)
      .lean();

    ok(res, developers.map(mapLeaderboardRow));
  } catch (error) {
    next(error);
  }
};

export const getTopLeaderboard = async (req, res, next) => {
  try {
    const limit = Number(req.query.limit) || 10;
    const developers = await User.find({
      role: "developer",
      "visibility.showLeaderboard": true
    })
      .select("username name avatarUrl publicRepos stats skillProfile")
      .sort({ "stats.developerScore": -1 })
      .limit(limit)
      .lean();

    ok(res, developers.map(mapLeaderboardRow));
  } catch (error) {
    next(error);
  }
};

export const getMyRank = async (req, res, next) => {
  try {
    const developers = await User.find({
      role: "developer",
      "visibility.showLeaderboard": true
    })
      .select("username stats")
      .sort({ "stats.developerScore": -1 })
      .lean();

    const rank = developers.findIndex((developer) => String(developer._id) === String(req.user.id)) + 1;
    const user = developers.find((developer) => String(developer._id) === String(req.user.id));

    ok(res, {
      username: user?.username || req.user.username,
      rank: rank > 0 ? rank : 0,
      score: user?.stats?.developerScore || 0
    });
  } catch (error) {
    next(error);
  }
};
