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

/**
 * Pay a USD amount back in the coin the user paid with, at the live price.
 * Returns { coin, amount, price, inc, note } — spread `inc` into a $inc update.
 * Falls back to USDT if the coin's price is unavailable.
 */
export const payoutIn = async (coin, usdAmount) => {
   // Never pay out a negative amount — a loss can't take more than was put in
  const usd = Math.max(0, parseFloat(Number(usdAmount || 0).toFixed(8)) || 0);
  let c = normalizePayWith(coin) || "USDT"; 
  let price = 1;
  if (!STABLE.includes(c)) {
    // Only pay out at a real live price — never the hard-coded fallback
    let live = null;
    try {
      live = Number((await getLiveRates())?.[c]) || null;
    } catch {
      /* feed down */
    }
    if (live) price = live;
    else c = "USDT"; // price unknown → pay the dollar amount in USDT instead
  }
  const amount = STABLE.includes(c)
    ? usd
    : Math.trunc((usd / price) * 1e8) / 1e8; // round down to 8 decimals
  return {
    coin: c,
    amount,
    price,
    inc: { [`wallet.balances.${c}`]: amount },
    note: STABLE.includes(c)
      ? ""
      : ` — paid back as ${amount} ${c} @ $${price.toLocaleString()}`,
  };
};

/**
 * Refund exactly what was charged (e.g. a cancelled pending order).
 * Uses the stored payCoin/payAmount; older records without them refund in USDT.
 */
export const refundExact = (record, usdAmount) => {
  if (record?.payCoin && record.payAmount > 0) {
    return {
      coin: record.payCoin,
      amount: record.payAmount,
      inc: { [`wallet.balances.${record.payCoin}`]: record.payAmount },
      note: STABLE.includes(record.payCoin)
        ? ""
        : ` — returned ${record.payAmount} ${record.payCoin}`,
    };
  }
  return {
    coin: "USDT",
    amount: usdAmount,
    inc: { "wallet.balances.USDT": usdAmount },
    note: "",
  };
};