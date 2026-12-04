import User from "../models/UserModel.js";
import { getLiveRates } from "./rateCache.js";

// Coins a user can pay with. Everything is priced in USD; USDT and USD count 1:1.
export const PAY_COINS = ["USDT", "USD", "BTC", "ETH", "SOL", "BNB"];
const STABLE = ["USDT", "USD"];

// Fallback prices if the live feed is down (only used for crypto coins)
const FALLBACK = { BTC: 65000, ETH: 3500, SOL: 150, BNB: 600 };

const round8Up = (n) => Math.ceil(n * 1e8) / 1e8;

/** Returns a valid coin code, or null if the coin isn't allowed. Default: USDT */
export const normalizePayWith = (coin) => {
  const c = String(coin || "USDT").toUpperCase();
  return PAY_COINS.includes(c) ? c : null;
};

/** Live USD price of a coin (1 for USDT / USD) */
export const coinUsdPrice = async (coin) => {
  if (STABLE.includes(coin)) return 1;
  let rates = null;
  try {
    rates = await getLiveRates();
  } catch {
    /* use fallback */
  }
  const price = Number(rates?.[coin]) || FALLBACK[coin];
  if (!price) throw new Error(`Price for ${coin} is unavailable right now`);
  return price;
};

/**
 * Work out how much of `coin` is needed to pay `usdAmount`.
 * user: a User doc (or lean object) with wallet.balances
 */
export const quotePayment = async (user, coin, usdAmount) => {
  const price = await coinUsdPrice(coin);
  const coinAmount = STABLE.includes(coin)
    ? parseFloat(Number(usdAmount).toFixed(8))
    : round8Up(usdAmount / price);
  const balance = Number(user?.wallet?.balances?.[coin] || 0);
  return {
    coin,
    price,
    usdAmount: parseFloat(Number(usdAmount).toFixed(8)),
    coinAmount,
    balance,
    balanceUsd: parseFloat((balance * price).toFixed(2)),
    enough: balance + 1e-9 >= coinAmount,
  };
};

/** Error message for a quote that isn't enough */
export const insufficientMessage = (q) =>
  STABLE.includes(q.coin)
    ? `Insufficient ${q.coin} balance. Required: $${q.usdAmount.toFixed(2)}, Available: $${q.balance.toFixed(2)}`
    : `Insufficient ${q.coin} balance. Required: ${q.coinAmount} ${q.coin} (≈ $${q.usdAmount.toFixed(2)} at $${q.price.toLocaleString()}), Available: ${q.balance} ${q.coin} (≈ $${q.balanceUsd.toFixed(2)})`;

/**
 * Atomically deduct the quoted coin amount. Throws if the balance is no longer enough.
 * extraInc: any other $inc fields to apply in the same update (e.g. wallet.locked)
 */
export const chargePayment = async (userId, q, extraInc = {}) => {
  const field = `wallet.balances.${q.coin}`;
  const updated = await User.findOneAndUpdate(
    { _id: userId, [field]: { $gte: q.coinAmount - 1e-9 } },
    { $inc: { [field]: -q.coinAmount, ...extraInc } },
    { returnDocument: "after" },
  );
  if (!updated) throw new Error(insufficientMessage(q));
  return updated;
};

/** Short text for notes / transactions, e.g. " — paid with 0.02 BTC @ $87,000" */
export const paidWithNote = (q) =>
  q && !STABLE.includes(q.coin)
    ? ` — paid with ${q.coinAmount} ${q.coin} @ $${q.price.toLocaleString()}`
    : "";

/** Fields to store on a record (trade, investment…) so you can see how it was paid */
export const paidWithFields = (q) =>
  q ? { payCoin: q.coin, payAmount: q.coinAmount, payPrice: q.price } : {};