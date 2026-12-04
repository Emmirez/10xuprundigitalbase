import User from "../models/UserModel.js";
import Transaction from "../models/TransactionModel.js";
import {
  successResponse,
  errorResponse,
  paginatedResponse,
} from "../utils/responseUtils.js";
import { sendNotification } from "../utils/notificationHelper.js";
import { sendAdminNotification } from "../utils/adminNotificationHelper.js";
import { sendWithdrawalOtpEmail } from "../utils/emailUtils.js";
import mongoose from "mongoose";

// Helper function to get user's total withdrawals for today
const getTodayWithdrawalTotal = async (userId) => {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date();
  endOfDay.setHours(23, 59, 59, 999);

  const result = await Transaction.aggregate([
    {
      $match: {
        user: new mongoose.Types.ObjectId(userId),
        type: "withdrawal",
        status: { $in: ["pending", "completed"] },
        createdAt: { $gte: startOfDay, $lte: endOfDay },
      },
    },
    {
      $group: {
        _id: null,
        total: { $sum: "$amount" },
      },
    },
  ]);

  return result.length > 0 ? result[0].total : 0;
};

// Withdrawal OTP store (in-memory, per user)
const withdrawalOtps = new Map(); // userId => { code, expiresAt, amount, currency, network, address }
const generateOtp = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

export const getWallet = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("wallet currency");
    return successResponse(res, 200, "Wallet fetched", { wallet: user.wallet });
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

export const requestDeposit = async (req, res) => {
  try {
    const { amount, currency, method, network, txHash, address, reference } =
      req.body;

    if (!amount || parseFloat(amount) <= 0) {
      return errorResponse(res, 400, "Amount must be greater than 0");
    }
    if (!currency) {
      return errorResponse(res, 400, "Currency is required");
    }

    // Build note based on method
    const isBank = method === "bank" || network === "bank_transfer";
    const note = isBank
      ? `Bank transfer deposit — Sender: ${address || "N/A"} | Ref: ${reference || "N/A"}`
      : `Crypto deposit — Network: ${network || "N/A"} | From: ${address || "N/A"}`;

    const txn = await Transaction.create({
      user: req.user._id,
      type: "deposit",
      status: "pending",
      amount: parseFloat(amount),
      currency: currency || "USDT",
      txHash: txHash || reference || undefined,
      network: network || undefined,
      address: address || undefined,
      note,
      // Store receipt file path if uploaded
      ...(req.file ? { receipt: req.file.path } : {}),
    });

    return successResponse(
      res,
      201,
      "Deposit request submitted. Awaiting admin confirmation.",
      {
        transaction: txn,
        depositAddress: isBank ? null : "Address shown on deposit page",
      },
    );
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

//  Withdrawal helpers
const FIAT_METHODS = ["bank", "paypal", "skrill"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// USDT withdrawals can use USDT + USD together (shown as "USDT (incl. USD)")
const spendableBalance = (wallet, currency) => {
  const b = wallet?.balances || {};
  return currency === "USDT" ? (b.USDT || 0) + (b.USD || 0) : b[currency] || 0;
};

// Check bank / PayPal / Skrill details and build a readable summary for admin
const checkPayout = (method, d = {}) => {
  const clean = (v) => String(v || "").trim().slice(0, 120);
  if (method === "bank") {
    const p = {
      accountName: clean(d.accountName),
      bankName: clean(d.bankName),
      accountNumber: clean(d.accountNumber),
      routingNumber: clean(d.routingNumber), // optional (US banks)
      swiftCode: clean(d.swiftCode),
      country: clean(d.country),
    };
    if (!p.accountName || !p.bankName || !p.accountNumber || !p.swiftCode || !p.country)
      return { error: "Please fill in all bank details" };
    return {
      details: p,
      summary: `Bank: ${p.accountName} · ${p.bankName} · ${p.accountNumber}${p.routingNumber ? ` · Routing ${p.routingNumber}` : ""} · SWIFT ${p.swiftCode} · ${p.country}`, 
    };
  }
  const email = clean(d.email).toLowerCase();
  if (!EMAIL_RE.test(email))
    return { error: `Enter a valid ${method === "paypal" ? "PayPal" : "Skrill"} email` };
  return {
    details: { email },
    summary: `${method === "paypal" ? "PayPal" : "Skrill"}: ${email}`,
  };
};

export const sendWithdrawalOtp = async (req, res) => {
  try {
    const { amount, currency, network, method = "crypto", payoutDetails } =
      req.body;
    let { address } = req.body;

    if (!amount || parseFloat(amount) <= 0)
      return errorResponse(res, 400, "Amount must be greater than 0");

    if (FIAT_METHODS.includes(method)) {
      if ((currency || "USDT") !== "USDT")
        return errorResponse(res, 400, "Bank, PayPal and Skrill withdrawals are paid from USDT");
      const chk = checkPayout(method, payoutDetails);
      if (chk.error) return errorResponse(res, 400, chk.error);
      address = chk.summary;
    }
    if (!address?.trim())
      return errorResponse(res, 400, "Withdrawal address is required");

    const user = await User.findById(req.user._id).select(
      "email firstName kyc wallet withdrawalLimit",
    );

    if (user.kyc.status !== "approved")
      return errorResponse(
        res,
        403,
        "KYC verification required for withdrawals",
      );

    const txnCurrency = currency || "USDT";
    const coinBalance = spendableBalance(user.wallet, txnCurrency);

    if (coinBalance < parseFloat(amount))
      return errorResponse(res, 400, `Insufficient ${txnCurrency} balance`);

    // ✅ WITHDRAWAL LIMIT CHECK
    const todayTotal = await getTodayWithdrawalTotal(req.user._id);
    const userLimit = user.withdrawalLimit || 300;
    const newTotal = todayTotal + parseFloat(amount);

    if (newTotal > userLimit) {
      const remaining = userLimit - todayTotal;
      return errorResponse(
        res,
        400,
        `Daily withdrawal limit exceeded. You have $${todayTotal.toFixed(2)} / $${userLimit} used today. Remaining: $${remaining > 0 ? remaining.toFixed(2) : 0}. Please try again tomorrow or request a limit increase.`,
      );
    }

    const code = generateOtp();
    const expiresAt = Date.now() + 10 * 60 * 1000;

    withdrawalOtps.set(req.user._id.toString(), {
      code,
      expiresAt,
      amount: parseFloat(amount),
      currency: txnCurrency,
      network,
      address: address.trim(),
    });

    // Respond immediately — OTP is saved, user can't tell email is still sending
    successResponse(res, 200, "Verification code sent to your email");

    // Fire and forget — email sends in background
    sendWithdrawalOtpEmail(user, { amount, currency: txnCurrency, code }).catch(
      (err) => console.error("[sendWithdrawalOtp] email failed:", err.message),
    );
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

export const requestWithdrawal = async (req, res) => {
  try {
    const { currency, network, bankName, accountNo, otp, payoutDetails } =
      req.body;
    const method = req.body.method || "crypto";
    const amount = parseFloat(req.body.amount);
    let { address } = req.body;
    let payout = undefined;
    if (FIAT_METHODS.includes(method)) {
      if ((currency || "USDT") !== "USDT")
        return errorResponse(res, 400, "Bank, PayPal and Skrill withdrawals are paid from USDT");
      const chk = checkPayout(method, payoutDetails);
      if (chk.error) return errorResponse(res, 400, chk.error);
      address = chk.summary;
      payout = chk.details;
    }

    //  OTP verification
    const otpRecord = withdrawalOtps.get(req.user._id.toString());
    if (!otpRecord)
      return errorResponse(
        res,
        400,
        "No pending verification. Please request a code first.",
      );
    if (Date.now() > otpRecord.expiresAt) {
      withdrawalOtps.delete(req.user._id.toString());
      return errorResponse(
        res,
        400,
        "Verification code expired. Please request a new one.",
      );
    }
    if (otpRecord.code !== otp?.toString().trim())
      return errorResponse(res, 400, "Invalid verification code.");

    // Clear OTP after successful verification
    withdrawalOtps.delete(req.user._id.toString());

    if (!amount || amount <= 0)
      return errorResponse(res, 400, "Amount must be greater than 0");

    // Get user with wallet
    const user = await User.findById(req.user._id).select(
      "wallet kyc.status firstName lastName email",
    );

    const txnCurrency = currency || "USDT";

    if (user.kyc.status !== "approved") {
      return errorResponse(
        res,
        403,
        "KYC verification required for withdrawals",
      );
    }

    // Get the actual coin balance (USDT includes the USD balance)
    const coinBalance = spendableBalance(user.wallet, txnCurrency);

    if (coinBalance <= 0) {
      return errorResponse(
        res,
        400,
        `Insufficient ${txnCurrency} balance. You have ${coinBalance} ${txnCurrency}`,
      );
    }

    if (coinBalance < amount) {
      return errorResponse(
        res,
        400,
        `Insufficient ${txnCurrency} balance. Available: ${coinBalance} ${txnCurrency}, Requested: ${amount} ${txnCurrency}`,
      );
    }

    // Deduct wallet. For USDT take USDT first, then the rest from USD.
    let deduct;
    if (txnCurrency === "USDT") {
      const usdt = user.wallet?.balances?.USDT || 0;
      const fromUsdt = Math.min(usdt, amount);
      const fromUsd = parseFloat((amount - fromUsdt).toFixed(8));
      deduct = {
        "wallet.balances.USDT": parseFloat((usdt - fromUsdt).toFixed(8)),
        ...(fromUsd > 0
          ? {
              "wallet.balances.USD": parseFloat(
                ((user.wallet?.balances?.USD || 0) - fromUsd).toFixed(8),
              ),
            }
          : {}),
      };
    } else {
      deduct = {
        [`wallet.balances.${txnCurrency}`]: parseFloat(
          (coinBalance - amount).toFixed(8),
        ),
      };
    }
    User.findByIdAndUpdate(req.user._id, { $set: deduct }).catch((err) =>
      console.error("[requestWithdrawal] wallet deduct:", err.message),
    );

    const txn = await Transaction.create({
      user: req.user._id,
      type: "withdrawal",
      status: "pending",
      amount: parseFloat(amount),
      currency: txnCurrency,
      address,
      network,
      bankName: payout?.bankName || bankName,
      accountNo: payout?.accountNumber || accountNo,
      method,
      ...(payout ? { payoutDetails: payout } : {}),
    });

    // Send user notification (fire and forget)
    sendNotification(
      req.user._id,
      "wallet",
      "Withdrawal Request Submitted",
      `Your withdrawal request for ${amount} ${txnCurrency} has been submitted and is pending approval.`,
      {
        amount,
        currency: txnCurrency,
        transactionId: txn._id,
        status: "pending",
      },
      "/wallet",
    ).catch(() => {});

    // Send admin notification (fire and forget)
    sendAdminNotification(
      "withdrawal",
      "Withdrawal Request",
      `${user.firstName} ${user.lastName} requested withdrawal of ${amount} ${txnCurrency}`,
      {
        userId: req.user._id,
        amount,
        currency: txnCurrency,
        transactionId: txn._id,
        address,
        network,
        bankName,
        accountNo,
      },
      "/admin/transactions",
      req.user._id,
      "User",
    ).catch(() => {});

    return successResponse(
      res,
      201,
      "Withdrawal request submitted. Processing within 24 hours.",
      { transaction: txn },
    );
  } catch (err) {
    console.error("[requestWithdrawal] Error:", err);
    return errorResponse(res, 500, err.message);
  }
};

export const getTransactionHistory = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const filter = { user: req.user._id };

    if (req.query.type) filter.type = req.query.type;
    if (req.query.status) filter.status = req.query.status;

    const [transactions, total] = await Promise.all([
      Transaction.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Transaction.countDocuments(filter),
    ]);

    return paginatedResponse(res, "Transactions fetched", transactions, {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// limit check
export const getUserWithdrawalLimit = async (req, res) => {
  try {
    const userId = req.user._id; // Use the logged-in user's ID
    
    const user = await User.findById(userId).select("withdrawalLimit firstName lastName email");
    if (!user) return errorResponse(res, 404, "User not found");
    
    // Get today's withdrawal total
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);
    
    const result = await Transaction.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(userId),
          type: "withdrawal",
          status: { $in: ["pending", "completed"] },
          createdAt: { $gte: startOfDay, $lte: endOfDay }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$amount" }
        }
      }
    ]);
    
    const usedToday = result.length > 0 ? result[0].total : 0;
    const dailyLimit = user.withdrawalLimit || 300;
    const remaining = Math.max(0, dailyLimit - usedToday);
    
    return successResponse(res, 200, "Withdrawal limit fetched", {
      dailyLimit: dailyLimit,
      usedToday: usedToday,
      remaining: remaining,
    });
  } catch (err) {
    console.error("[getUserWithdrawalLimit] error:", err);
    return errorResponse(res, 500, err.message);
  }
};