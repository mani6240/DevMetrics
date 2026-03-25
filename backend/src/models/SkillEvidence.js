import mongoose from "mongoose";

const evidenceItemSchema = new mongoose.Schema(
  {
    repositoryId: { type: mongoose.Schema.Types.ObjectId, ref: "Repository" },
    repositoryName: String,
    repositoryUrl: String,
    source: String,
    detail: String,
    weight: Number
  },
  { _id: false }
);

const skillEvidenceSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true },
    normalizedName: { type: String, required: true },
    category: { type: String, required: true },
    level: { type: Number, default: 0 },
    status: { type: String, default: "Foundational" },
    confidence: { type: Number, default: 0 },
    repoCount: { type: Number, default: 0 },
    evidenceCount: { type: Number, default: 0 },
    totalWeight: { type: Number, default: 0 },
    lastObservedAt: Date,
    evidence: { type: [evidenceItemSchema], default: [] }
  },
  { timestamps: true }
);

skillEvidenceSchema.index({ userId: 1, normalizedName: 1 }, { unique: true });

export const SkillEvidence = mongoose.model("SkillEvidence", skillEvidenceSchema);
