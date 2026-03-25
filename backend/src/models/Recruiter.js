import mongoose from "mongoose";

const recruiterSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    companyName: String,
    designation: String,
    savedProfilesCount: { type: Number, default: 0 },
    searchHistory: { type: [String], default: [] }
  },
  { timestamps: true }
);

export const Recruiter = mongoose.model("Recruiter", recruiterSchema);
