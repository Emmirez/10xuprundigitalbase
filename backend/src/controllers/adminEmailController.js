import User from "../models/UserModel.js";
import AdminEmail from "../models/AdminEmailModel.js";
import { sendAdminMessageEmail } from "../utils/emailUtils.js";
import { successResponse, errorResponse } from "../utils/responseUtils.js";

// POST /api/admin/emails  { userId, subject, message }
export const sendUserEmail = async (req, res) => {
  try {
    const userId = String(req.body.userId || "");
    const subject = String(req.body.subject || "").trim();
    const message = String(req.body.message || "").trim();

    if (!userId) return errorResponse(res, 400, "Choose a user");
    if (subject.length < 3) return errorResponse(res, 400, "Subject is too short");
    if (subject.length > 150) return errorResponse(res, 400, "Subject must be 150 characters or less");
    if (message.length < 5) return errorResponse(res, 400, "Message is too short");
    if (message.length > 5000) return errorResponse(res, 400, "Message must be 5000 characters or less");

    const user = await User.findById(userId).select("firstName lastName email");
    if (!user) return errorResponse(res, 404, "User not found");

    const record = {
      user: user._id,
      to: user.email,
      toName: `${user.firstName || ""} ${user.lastName || ""}`.trim(),
      subject,
      message,
      sentBy: req.user._id,
    };

    try {
      await sendAdminMessageEmail(user, { subject, message });
    } catch (err) {
      await AdminEmail.create({ ...record, status: "failed", error: err.message?.slice(0, 300) });
      return errorResponse(res, 502, "Email could not be sent. Check your Brevo settings and try again.");
    }

    const saved = await AdminEmail.create(record);
    return successResponse(res, 201, `Email sent to ${user.email}`, { email: saved });
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// GET /api/admin/emails?page=1&limit=20
export const getSentEmails = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, parseInt(req.query.limit) || 20);
    const [emails, total] = await Promise.all([
      AdminEmail.find()
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate("sentBy", "firstName lastName")
        .lean(),
      AdminEmail.countDocuments(),
    ]);
    return successResponse(res, 200, "Sent emails", {
      emails,
      pagination: { page, pages: Math.max(1, Math.ceil(total / limit)), total },
    });
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};


// DELETE /api/admin/emails/:id — removes the record from the history only
// (the email itself has already been delivered and can't be recalled)
export const deleteSentEmail = async (req, res) => {
  try {
    const deleted = await AdminEmail.findByIdAndDelete(req.params.id);
    if (!deleted) return errorResponse(res, 404, "Email record not found");
    return successResponse(res, 200, "Email removed from history", { id: deleted._id });
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};