import express from "express";
import { body } from "express-validator";
import * as depositSettings from "../controllers/depositSettingsController.js";
import * as userController from "../controllers/userController.js";
import { protect, requireEmailVerified } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import multer from "multer";


const router = express.Router();

const upload = multer({ storage: multer.memoryStorage() });

router.use(protect);

router.get("/me", userController.getMyProfile);
router.patch("/me", userController.updateMyProfile);

// Profile photo — images only, max 5MB
const avatarUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter(req, file, cb) {
    if (!file.mimetype.startsWith("image/"))
      return cb(new Error("Only image files are allowed"));
    cb(null, true);
  },
}).single("avatar");
router.post(
  "/me/avatar",
  (req, res, next) =>
    avatarUpload(req, res, (err) => {
      if (!err) return next();
      const message =
        err.code === "LIMIT_FILE_SIZE"
          ? "Image must be 5MB or smaller"
          : err.message;
      return res.status(400).json({ success: false, message });
    }),
  userController.uploadAvatar,
);
router.delete("/me/avatar", userController.removeAvatar);
router.get("/dashboard", userController.getDashboardStats);
router.get("/trades", userController.getMyTrades);
router.get("/transactions", userController.getMyTransactions);
router.get('/deposit-settings', depositSettings.getDepositSettings)

router.patch(
  "/change-password",
  [
    body("currentPassword")
      .notEmpty()
      .withMessage("Current password is required"),
    body("newPassword")
      .isLength({ min: 8 })
      .withMessage("New password must be at least 8 characters"),
  ],
  validate,
  userController.changePassword,
);

router.post(
  "/kyc",
  requireEmailVerified,
  upload.fields([
    { name: "documentUrl", maxCount: 1 },
    { name: "backUrl", maxCount: 1 },
    { name: "selfieUrl", maxCount: 1 },
  ]),
  validate,
  userController.submitKYC,
);

export default router;
