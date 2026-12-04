import mongoose from "mongoose";

// Clear any cached model
if (mongoose.models.TraderStory) {
  delete mongoose.models.TraderStory;
}

const traderStorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    role: { type: String, default: "Online Trader", trim: true },
    roi: { type: String, default: "" },
    copiers: { type: String, default: "" },
    rating: { type: Number, min: 1, max: 5, default: 5.0 },
    videoUrl: { type: String, default: "" },
    videoPublicId: { type: String, default: "" },
    thumbnail: { type: String, default: "" },
    thumbnailPublicId: { type: String, default: "" },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const TraderStory = mongoose.model("TraderStory", traderStorySchema);
export default TraderStory;
