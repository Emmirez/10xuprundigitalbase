import { v2 as cloudinary } from "cloudinary";
import TraderStory from "../models/TraderStory.js";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

function uploadVideoBuffer(buffer, folder) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: "video" },
      (error, result) => {
        if (error) return reject(error);
        resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );
    stream.end(buffer);
  });
}

function uploadImageBuffer(buffer, folder) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        transformation: [{ width: 400, height: 534, crop: "fill", gravity: "face" }],
      },
      (error, result) => {
        if (error) return reject(error);
        resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );
    stream.end(buffer);
  });
}

async function destroyAsset(publicId, resourceType = "image") {
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
  } catch (err) {
    console.warn("[TraderStory] Cloudinary destroy failed:", err.message);
  }
}

// PUBLIC — GET /api/trader-stories
export const getTraderStories = async (req, res) => {
  try {
    const stories = await TraderStory.find({ isActive: true })
      .sort({ order: 1, createdAt: -1 })
      .select("-videoPublicId -thumbnailPublicId");
    res.json(stories);
  } catch (err) {
    console.error("[TraderStory] getTraderStories:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ADMIN — GET /api/trader-stories/admin
export const adminGetAllStories = async (req, res) => {
  try {
    const stories = await TraderStory.find().sort({ order: 1, createdAt: -1 });
    res.json(stories);
  } catch (err) {
    console.error("[TraderStory] adminGetAllStories:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ADMIN — POST /api/trader-stories/admin
export const adminCreateStory = async (req, res) => {
  try {
    const { name, role, roi, copiers, rating, videoUrl } = req.body;
    if (!name) return res.status(400).json({ message: "Name is required" });

    let finalVideoUrl = videoUrl || "";
    let videoPublicId = "";
    let thumbnail = "";
    let thumbnailPublicId = "";

    if (req.files?.video?.[0]) {
      const r = await uploadVideoBuffer(req.files.video[0].buffer, "trader-stories/videos");
      finalVideoUrl = r.url;
      videoPublicId = r.publicId;
    }

    if (req.files?.thumbnail?.[0]) {
      const r = await uploadImageBuffer(req.files.thumbnail[0].buffer, "trader-stories/thumbnails");
      thumbnail = r.url;
      thumbnailPublicId = r.publicId;
    }

    const last = await TraderStory.findOne().sort({ order: -1 });
    const order = last ? last.order + 1 : 0;

    const story = await TraderStory.create({
      name,
      role: role || "Online Trader",
      roi: roi || "",
      copiers: copiers || "",
      rating: parseFloat(rating) || 5.0,
      videoUrl: finalVideoUrl,
      videoPublicId,
      thumbnail,
      thumbnailPublicId,
      order,
    });

    res.status(201).json(story);
  } catch (err) {
    console.error("[TraderStory] adminCreateStory:", err);
    res.status(500).json({ message: "Server error", detail: err.message });
  }
};

// ADMIN — PUT /api/trader-stories/admin/:id
export const adminUpdateStory = async (req, res) => {
  try {
    const story = await TraderStory.findById(req.params.id);
    if (!story) return res.status(404).json({ message: "Story not found" });

    const { name, role, roi, copiers, rating, videoUrl, isActive, order } = req.body;

    if (name !== undefined) story.name = name;
    if (role !== undefined) story.role = role;
    if (roi !== undefined) story.roi = roi;
    if (copiers !== undefined) story.copiers = copiers;
    if (rating !== undefined) story.rating = parseFloat(rating);
    if (isActive !== undefined) story.isActive = isActive === "true" || isActive === true;
    if (order !== undefined) story.order = parseInt(order);
    if (videoUrl !== undefined && !req.files?.video?.[0]) story.videoUrl = videoUrl;

    if (req.files?.video?.[0]) {
      await destroyAsset(story.videoPublicId, "video");
      const r = await uploadVideoBuffer(req.files.video[0].buffer, "trader-stories/videos");
      story.videoUrl = r.url;
      story.videoPublicId = r.publicId;
    }

    if (req.files?.thumbnail?.[0]) {
      await destroyAsset(story.thumbnailPublicId, "image");
      const r = await uploadImageBuffer(req.files.thumbnail[0].buffer, "trader-stories/thumbnails");
      story.thumbnail = r.url;
      story.thumbnailPublicId = r.publicId;
    }

    await story.save();
    const obj = story.toObject();
    delete obj.videoPublicId;
    delete obj.thumbnailPublicId;
    res.json(obj);
  } catch (err) {
    console.error("[TraderStory] adminUpdateStory:", err);
    res.status(500).json({ message: "Server error", detail: err.message });
  }
};

// ADMIN — DELETE /api/trader-stories/admin/:id
export const adminDeleteStory = async (req, res) => {
  try {
    const story = await TraderStory.findById(req.params.id);
    if (!story) return res.status(404).json({ message: "Story not found" });

    await destroyAsset(story.videoPublicId, "video");
    await destroyAsset(story.thumbnailPublicId, "image");
    await story.deleteOne();

    res.json({ success: true, message: "Story removed" });
  } catch (err) {
    console.error("[TraderStory] adminDeleteStory:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ADMIN — PATCH /api/trader-stories/admin/reorder
export const adminReorderStories = async (req, res) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids)) return res.status(400).json({ message: "ids must be an array" });
    await Promise.all(ids.map((id, index) => TraderStory.findByIdAndUpdate(id, { order: index })));
    res.json({ success: true });
  } catch (err) {
    console.error("[TraderStory] adminReorderStories:", err);
    res.status(500).json({ message: "Server error" });
  }
};