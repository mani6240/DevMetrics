import mongoose from "mongoose";

const snapshotSkillSchema = new mongoose.Schema(
  {
    name: String,
    level: { type: Number, default: 0 }
  },
  { _id: false }
);

const metricSnapshotSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    date: { type: Date, required: true, index: true },
    commits: { type: Number, default: 0 },
    pullRequests: { type: Number, default: 0 },
    issues: { type: Number, default: 0 },
    codeReviews: { type: Number, default: 0 },
    repositories: { type: Number, default: 0 },
    totalStars: { type: Number, default: 0 },
    consistencyScore: { type: Number, default: 0 },
    skillScore: { type: Number, default: 0 },
    developerScore: { type: Number, default: 0 },
    topSkills: {
      type: [snapshotSkillSchema],
      default: []
    },
    languageUsage: {
      type: [{ name: String, percentage: Number }],
      default: []
    }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const MetricSnapshot = mongoose.model("MetricSnapshot", metricSnapshotSchema);
