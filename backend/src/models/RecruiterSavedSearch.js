import mongoose from "mongoose";

const recruiterSavedSearchSchema = new mongoose.Schema(
  {
    recruiterId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true },
    filters: {
      q: { type: String, default: "" },
      skill: { type: String, default: "" },
      role: { type: String, default: "" },
      location: { type: String, default: "" },
      availability: { type: String, default: "" },
      hasDemo: { type: Boolean, default: false },
      minScore: { type: Number, default: 0 },
      minReadiness: { type: Number, default: 0 }
    }
  },
  { timestamps: true }
);

export const RecruiterSavedSearch = mongoose.model("RecruiterSavedSearch", recruiterSavedSearchSchema);
