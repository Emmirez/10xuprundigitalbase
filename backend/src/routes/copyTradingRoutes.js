// backend/src/routes/copyTradingRoutes.js
import express from "express";
import { body } from "express-validator";
import multer from "multer";
import * as copyTradingController from "../controllers/copyTradingController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";

const router = express.Router();

// User routes (protected)
router.use(protect);

// Configure multer for memory storage (for Cloudinary upload)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit for avatars
  fileFilter(req, file, cb) {
    if (file.fieldname === "avatar" && !file.mimetype.startsWith("image/")) {
      return cb(new Error("Only image files allowed for avatar"));
    }
    cb(null, true);
  },
});

router.get("/traders", copyTradingController.getTopTraders);
router.get("/traders/:id", copyTradingController.getTraderDetails);
router.get("/my-follows", copyTradingController.getMyFollowedTraders);
router.get("/stats", copyTradingController.getCopyStats);

router.patch(
  "/allocation/:copyTradeId",
  copyTradingController.updateAllocation,
);

router.get("/history", copyTradingController.getCopyTradeHistory);
router.post(
  "/follow",
  [
    body("traderId").notEmpty().withMessage("Trader ID required"),
    body("allocationType").isIn(["fixed", "percentage"]),
    body("allocationAmount").isNumeric().optional(),
    body("allocationPercentage").isNumeric().optional(),
  ],
  validate,
  copyTradingController.followTrader,
);
router.post("/:traderId/unfollow", copyTradingController.unfollowTrader);
router.patch(
  "/settings/:copyTradeId",
  copyTradingController.updateCopySettings,
);

// Admin routes
router.get("/admin/all", adminOnly, copyTradingController.getAllTraders);
router.post("/admin/trader", adminOnly, upload.single("avatar"), copyTradingController.manageTrader);
router.patch(
  "/admin/trader/:id",
  adminOnly,
  copyTradingController.updateTrader,
);
router.delete(
  "/admin/trader/:id",
  adminOnly,
  copyTradingController.deleteTrader,
);

router.post(
  "/admin/trade/open",
  adminOnly,
  copyTradingController.openTraderTrade,
);
router.post(
  "/admin/trade/:tradeId/close",
  adminOnly,
  copyTradingController.closeTraderTrade,
);
router.get(
  "/admin/trader/:traderId/trades",
  adminOnly,
  copyTradingController.getTraderTrades,
);

export default router;
