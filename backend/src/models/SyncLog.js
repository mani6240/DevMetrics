import mongoose from "mongoose";

const syncLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    status: { type: String, enum: ["pending", "success", "failed"], default: "pending" },
    source: { type: String, default: "github" },
    startedAt: Date,
    finishedAt: Date,
    errorMessage: String
  },
  { timestamps: true }
);

export const SyncLog = mongoose.model("SyncLog", syncLogSchema);
