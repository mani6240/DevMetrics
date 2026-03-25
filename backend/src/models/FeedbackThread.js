import mongoose from "mongoose";

const feedbackMessageSchema = new mongoose.Schema(
  {
    senderId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    senderRole: { type: String, enum: ["recruiter", "developer"], required: true },
    type: { type: String, enum: ["feedback", "question", "reply"], default: "reply" },
    body: { type: String, required: true, trim: true },
    createdAt: { type: Date, default: Date.now }
  },
  { _id: true, id: false }
);

const feedbackThreadSchema = new mongoose.Schema(
  {
    recruiterId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    developerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    status: { type: String, enum: ["open", "closed"], default: "open" },
    stageSnapshot: {
      type: String,
      enum: ["saved", "shortlisted", "interview", "offer", "archived", ""],
      default: ""
    },
    unreadByRecruiter: { type: Number, default: 0 },
    unreadByDeveloper: { type: Number, default: 0 },
    lastMessageAt: { type: Date, default: Date.now },
    messages: { type: [feedbackMessageSchema], default: [] }
  },
  { timestamps: true }
);

feedbackThreadSchema.index({ recruiterId: 1, developerId: 1 }, { unique: true });

export const FeedbackThread = mongoose.model("FeedbackThread", feedbackThreadSchema);
