import express from "express";
import multer from "multer";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import {
  getTraderStories,
  adminGetAllStories,
  adminCreateStory,
  adminUpdateStory,
  adminDeleteStory,
  adminReorderStories,
} from "../controllers/traderStoryController.js";

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 200 * 1024 * 1024 },
  fileFilter(req, file, cb) {
    if (file.fieldname === "video" && !file.mimetype.startsWith("video/")) {
      return cb(new Error("Only video files allowed for video field"));
    }
    if (file.fieldname === "thumbnail" && !file.mimetype.startsWith("image/")) {
      return cb(new Error("Only image files allowed for thumbnail field"));
    }
    cb(null, true);
  },
});

const uploadFields = upload.fields([
  { name: "video", maxCount: 1 },
  { name: "thumbnail", maxCount: 1 },
]);

// PUBLIC
router.get("/", getTraderStories);

// ADMIN
router.use(protect, adminOnly);
router.get("/admin", adminGetAllStories);
router.post("/admin", uploadFields, adminCreateStory);
router.put("/admin/:id", uploadFields, adminUpdateStory);
router.delete("/admin/:id", adminDeleteStory);
router.patch("/admin/reorder", adminReorderStories);

export default router;
