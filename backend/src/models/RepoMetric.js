import mongoose from "mongoose";

const repoMetricSchema = new mongoose.Schema(
  {
    repositoryId: { type: mongoose.Schema.Types.ObjectId, ref: "Repository", required: true, index: true },
    date: { type: Date, required: true, index: true },
    commits: { type: Number, default: 0 },
    additions: { type: Number, default: 0 },
    deletions: { type: Number, default: 0 },
    contributors: { type: Number, default: 0 },
    openIssues: { type: Number, default: 0 },
    closedIssues: { type: Number, default: 0 },
    qualityScore: { type: Number, default: 0 },
    activityTrend: { type: Number, default: 0 }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const RepoMetric = mongoose.model("RepoMetric", repoMetricSchema);
