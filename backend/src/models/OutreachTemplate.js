import mongoose from "mongoose";

const outreachTemplateSchema = new mongoose.Schema(
  {
    recruiterId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true },
    subject: { type: String, default: "", trim: true },
    body: { type: String, required: true, trim: true }
  },
  { timestamps: true }
);

export const OutreachTemplate = mongoose.model("OutreachTemplate", outreachTemplateSchema);
