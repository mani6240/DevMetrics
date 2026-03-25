import { User } from "../../models/User.js";

export const normalizeRecruiterFilters = ({
  q = "",
  skill = "",
  role = "",
  location = "",
  availability = "",
  hasDemo = false,
  minScore = 0,
  minReadiness = 0
} = {}) => ({
  q: String(q || "").trim(),
  skill: String(skill || "").trim(),
  role: String(role || "").trim(),
  location: String(location || "").trim(),
  availability: String(availability || "").trim(),
  hasDemo: hasDemo === true || hasDemo === "true",
  minScore: Math.max(0, Math.min(100, Number(minScore) || 0)),
  minReadiness: Math.max(0, Math.min(100, Number(minReadiness) || 0))
});

export const searchDevelopers = async (rawFilters = {}) => {
  const { q, skill, role, location, availability, minScore, minReadiness } = normalizeRecruiterFilters(rawFilters);
  const query = {
    role: "developer",
    "visibility.profilePublic": true,
    "visibility.showRecruiterAccess": true,
    "stats.developerScore": { $gte: minScore },
    "skillProfile.recruiterReadiness": { $gte: minReadiness }
  };
  const andConditions = [];

  if (q) {
    andConditions.push({
      $or: [
      { username: { $regex: q, $options: "i" } },
      { name: { $regex: q, $options: "i" } },
      { bio: { $regex: q, $options: "i" } },
      { company: { $regex: q, $options: "i" } }
      ]
    });
  }

  if (skill) {
    andConditions.push({
      $or: [
        { "skillProfile.topSkills.name": { $regex: skill, $options: "i" } },
        { bio: { $regex: skill, $options: "i" } }
      ]
    });
  }

  if (role) {
    query["skillProfile.primaryRole"] = { $regex: `^${role}$`, $options: "i" };
  }

  if (location) {
    query.location = { $regex: location, $options: "i" };
  }

  if (availability) {
    query.availabilityStatus = availability;
  }

  if (andConditions.length) {
    query.$and = andConditions;
  }

  return User.find(query)
    .select(
      "username name avatarUrl bio headline company location availabilityStatus preferredRole yearsOfExperience portfolioUrl linkedinUrl resumeUrl publicRepos lastGithubSyncAt stats skillProfile visibility"
    )
    .sort({ "stats.developerScore": -1 })
    .limit(30);
};
