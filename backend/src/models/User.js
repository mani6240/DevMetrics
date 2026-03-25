import mongoose from "mongoose";

const authProviderSchema = new mongoose.Schema(
  {
    local: { type: Boolean, default: false },
    github: { type: Boolean, default: false },
    google: { type: Boolean, default: false }
  },
  { _id: false }
);

const visibilitySchema = new mongoose.Schema(
  {
    profilePublic: { type: Boolean, default: true },
    showEmail: { type: Boolean, default: false },
    showLeaderboard: { type: Boolean, default: true },
    showRecruiterAccess: { type: Boolean, default: true }
  },
  { _id: false }
);

const skillSummarySchema = new mongoose.Schema(
  {
    name: String,
    category: String,
    level: { type: Number, default: 0 },
    status: { type: String, default: "Foundational" },
    repoCount: { type: Number, default: 0 },
    confidence: { type: Number, default: 0 },
    evidenceCount: { type: Number, default: 0 }
  },
  { _id: false }
);

const statsSchema = new mongoose.Schema(
  {
    totalCommits: { type: Number, default: 0 },
    totalPullRequests: { type: Number, default: 0 },
    totalIssues: { type: Number, default: 0 },
    totalStars: { type: Number, default: 0 },
    totalForks: { type: Number, default: 0 },
    developerScore: { type: Number, default: 0 },
    leaderboardRank: { type: Number, default: 0 },
    streakDays: { type: Number, default: 0 },
    consistencyScore: { type: Number, default: 0 },
    skillGrowthScore: { type: Number, default: 0 },
    momentum: { type: Number, default: 0 }
  },
  { _id: false }
);

const skillProfileSchema = new mongoose.Schema(
  {
    overallSkillScore: { type: Number, default: 0 },
    recruiterReadiness: { type: Number, default: 0 },
    profileStrength: { type: Number, default: 0 },
    primaryRole: { type: String, default: "Developer" },
    skillStatus: { type: String, default: "Foundational" },
    topSkills: { type: [skillSummarySchema], default: [] },
    lastAnalyzedAt: Date
  },
  { _id: false }
);

const resumeDataSchema = new mongoose.Schema(
  {
    fileKey: String, // S3 key or local path
    fileName: String,
    url: String,
    storage: { type: String, enum: ['s3', 'local'], default: 'local' },
    uploadedAt: Date,
    atsScore: {
      overall: { type: Number, default: 0 },
      skills: { type: Number, default: 0 },
      softSkills: { type: Number, default: 0 },
      keywordMatch: { type: Number, default: 0 },
      experience: String, // 'entry', 'mid', 'senior'
      lastEvaluatedAt: Date
    },
    parsedData: {
      wordCount: Number,
      characterCount: Number,
      extractedText: { type: String, select: false }, // Not selected by default
      softSkills: [String],
      hardSkills: [String]
    }
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ["developer", "recruiter"], default: "developer" },
    githubId: { type: String, index: true },
    googleId: { type: String, index: true },
    username: { type: String, required: true, unique: true, trim: true },
    name: String,
    email: String,
    passwordHash: String,
    avatarUrl: String,
    bio: String,
    headline: String,
    availabilityStatus: {
      type: String,
      enum: ["open", "interviewing", "not-looking", ""],
      default: ""
    },
    careerGoal: {
      type: String,
      enum: ["frontend", "backend", "full-stack", "data", "devops", "mobile", ""],
      default: ""
    },
    preferredRole: String,
    yearsOfExperience: { type: Number, default: 0 },
    company: String,
    location: String,
    blog: String,
    portfolioUrl: String,
    linkedinUrl: String,
    resumeUrl: String,
    followers: { type: Number, default: 0 },
    following: { type: Number, default: 0 },
    publicRepos: { type: Number, default: 0 },
    githubAccessToken: String,
    authProviders: { type: authProviderSchema, default: () => ({}) },
    visibility: { type: visibilitySchema, default: () => ({}) },
    stats: { type: statsSchema, default: () => ({}) },
    skillProfile: { type: skillProfileSchema, default: () => ({}) },
    resume: { type: resumeDataSchema, default: () => ({}) },
    hiddenRepositories: { type: [mongoose.Schema.Types.ObjectId], default: [] },
    lastGithubSyncAt: Date
  },
  { timestamps: true }
);

export const User = mongoose.model("User", userSchema);
