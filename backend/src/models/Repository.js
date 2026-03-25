import mongoose from "mongoose";

const languageSchema = new mongoose.Schema(
  {
    name: String,
    bytes: Number,
    percentage: Number
  },
  { _id: false }
);

const detectedSkillEvidenceSchema = new mongoose.Schema(
  {
    source: String,
    detail: String,
    weight: Number
  },
  { _id: false }
);

const detectedSkillSchema = new mongoose.Schema(
  {
    name: String,
    normalizedName: String,
    category: String,
    weight: { type: Number, default: 0 },
    confidence: { type: Number, default: 0 },
    sources: { type: [String], default: [] },
    evidence: { type: [detectedSkillEvidenceSchema], default: [] }
  },
  { _id: false }
);

const activityDaySchema = new mongoose.Schema(
  {
    date: { type: String, required: true },
    count: { type: Number, default: 0 }
  },
  { _id: false }
);

const repositorySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    githubRepoId: { type: Number, index: true },
    name: { type: String, required: true },
    fullName: String,
    description: String,
    private: Boolean,
    defaultBranch: String,
    primaryLanguage: String,
    languages: { type: [languageSchema], default: [] },
    topics: { type: [String], default: [] },
    stars: { type: Number, default: 0 },
    forks: { type: Number, default: 0 },
    watchers: { type: Number, default: 0 },
    openIssues: { type: Number, default: 0 },
    size: { type: Number, default: 0 },
    repoUrl: String,
    homepageUrl: String,
    demoUrl: String,
    hasReadme: { type: Boolean, default: false },
    hasLicense: { type: Boolean, default: false },
    hasWiki: { type: Boolean, default: false },
    hasPages: { type: Boolean, default: false },
    hasIssues: { type: Boolean, default: true },
    hasProjects: { type: Boolean, default: false },
    hasDiscussions: { type: Boolean, default: false },
    commitCount: { type: Number, default: 0 },
    contributorCount: { type: Number, default: 0 },
    lastCommitAt: Date,
    activityDays: { type: [activityDaySchema], default: [] },
    activityScore: { type: Number, default: 0 },
    qualityScore: { type: Number, default: 0 },
    archived: { type: Boolean, default: false },
    isPinned: { type: Boolean, default: false },
    showOnProfile: { type: Boolean, default: true },
    includeInAnalysis: { type: Boolean, default: true },
    pinnedAt: Date,
    curationUpdatedAt: Date,
    analysisUpdatedAt: Date,
    inspectedFiles: { type: [String], default: [] },
    detectedSkills: { type: [detectedSkillSchema], default: [] }
  },
  { timestamps: true }
);

// Prevent duplicate repositories per user
repositorySchema.index({ userId: 1, githubRepoId: 1 }, { unique: true, sparse: true });

export const Repository = mongoose.model("Repository", repositorySchema);
