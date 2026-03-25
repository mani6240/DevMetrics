import mongoose from "mongoose";

const savedProfileSchema = new mongoose.Schema(
  {
    recruiterId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    developerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    stage: {
      type: String,
      enum: ["saved", "shortlisted", "interview", "offer", "archived"],
      default: "saved"
    },
    note: { type: String, default: "" }
  },
  { timestamps: true }
);

savedProfileSchema.index({ recruiterId: 1, developerId: 1 }, { unique: true });

export const SavedProfile = mongoose.model("SavedProfile", savedProfileSchema);
