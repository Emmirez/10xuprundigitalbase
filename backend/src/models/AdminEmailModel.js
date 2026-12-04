import mongoose from "mongoose";

// Emails the admin sends to a user from the "Send Email" section
const adminEmailSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    to: { type: String, required: true }, // user's email at the time of sending
    toName: { type: String, default: "" },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true },
    sentBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    status: { type: String, enum: ["sent", "failed"], default: "sent" },
    error: { type: String, default: "" },
  },
  { timestamps: true },
);

adminEmailSchema.index({ createdAt: -1 });

export default mongoose.model("AdminEmail", adminEmailSchema);