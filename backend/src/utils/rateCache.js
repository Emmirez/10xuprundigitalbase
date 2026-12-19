import { checkLiquidations } from "../controllers/tradeController.js";

// Live crypto prices.
// Primary source: Binance public market data (no API key, generous limits).
// Backup source:  CoinGecko (only used if Binance fails, to save the free quota).

let _cache = null; // { USD: 1, USDT: 1, BTC: 44800, ... }
let _tickers = null; // { BTC: { price, change24h, volume }, ... }
let _expiry = 0;
const TTL = 60_000;

// Our symbol → Binance pair (MATIC trades as POL on Binance since 2024)
const BINANCE_PAIRS = {
  BTC: "BTCUSDT",
  ETH: "ETHUSDT",
  SOL: "SOLUSDT",
  BNB: "BNBUSDT",
  XRP: "XRPUSDT",
  ADA: "ADAUSDT",
  DOT: "DOTUSDT",
  DOGE: "DOGEUSDT",
  AVAX: "AVAXUSDT",
  LINK: "LINKUSDT",
  MATIC: "POLUSDT",
  NEAR: "NEARUSDT",
  SUI: "SUIUSDT",
};

// Binance market-data hosts, tried in order
const BINANCE_HOSTS = [
  "https://data-api.binance.vision",
  "https://api.binance.com",
  "https://api1.binance.com",
];

// Our symbol → the trade symbol used for liquidation checks
const LIQ_SYMBOL = {
  BTC: "BTCUSDT",
  ETH: "ETHUSDT",
  SOL: "SOLUSDT",
  BNB: "BNBUSDT",
  XRP: "XRPUSDT",
  ADA: "ADAUSDT",
  DOT: "DOTUSDT",
  DOGE: "DOGEUSDT",
  AVAX: "AVAXUSDT",
  LINK: "LINKUSDT",
  MATIC: "MATICUSDT",
  NEAR: "NEARUSDT",
  SUI: "SUIUSDT",
};

const CG_IDS = {
  bitcoin: "BTC",
  ethereum: "ETH",
  solana: "SOL",
  binancecoin: "BNB",
  ripple: "XRP",
  cardano: "ADA",
  polkadot: "DOT",
  dogecoin: "DOGE",
  "avalanche-2": "AVAX",
  chainlink: "LINK",
  "matic-network": "MATIC",
  near: "NEAR",
  sui: "SUI",
};

//  Binance (primary)
async function fetchBinance() {
  const symbols = encodeURIComponent(JSON.stringify(Object.values(BINANCE_PAIRS)));
  let lastErr;
  for (const host of BINANCE_HOSTS) {
    try {
      const res = await fetch(`${host}/api/v3/ticker/24hr?symbols=${symbols}`, {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) throw new Error(`Binance ${res.status}`);
      const list = await res.json();
      if (!Array.isArray(list) || !list.length) throw new Error("Binance empty");

      const byPair = Object.fromEntries(list.map((t) => [t.symbol, t]));
      const tickers = {};
      for (const [sym, pair] of Object.entries(BINANCE_PAIRS)) {
        const t = byPair[pair];
        const price = Number(t?.lastPrice);
        if (price > 0) {
          tickers[sym] = {
            price,
            change24h: Number(t.priceChangePercent) || 0,
            volume: Number(t.quoteVolume) || 0,
          };
        }
      }
      if (!tickers.BTC) throw new Error("Binance missing BTC");
      return tickers;
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error("Binance unavailable");
}

//  CoinGecko (backup only)
async function fetchCoinGecko() {
  const ids = Object.keys(CG_IDS).join(",");
  const res = await fetch(
    `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true&include_24hr_vol=true`,
    {
      headers: {
        Accept: "application/json",
        "x-cg-demo-api-key": process.env.COINGECKO_API_KEY,
      },
      signal: AbortSignal.timeout(8000),
    },
  );
  if (!res.ok) throw new Error(`CoinGecko ${res.status}`);
  const cg = await res.json();
  if (!cg?.bitcoin?.usd) throw new Error("CoinGecko returned incomplete data");

  const tickers = {};
  for (const [id, sym] of Object.entries(CG_IDS)) {
    if (cg[id]?.usd) {
      tickers[sym] = {
        price: cg[id].usd,
        change24h: cg[id].usd_24h_change || 0,
        volume: cg[id].usd_24h_vol || 0,
      };
    }
  }
  return tickers;
}

async function fetchFresh() {
  let tickers;
  try {
    tickers = await fetchBinance();
  } catch (bErr) {
    console.warn("[rateCache] Binance failed, trying CoinGecko:", bErr.message);
    tickers = await fetchCoinGecko(); // throws if both fail
  }

  // Run liquidation checks on every fresh price
  for (const [sym, t] of Object.entries(tickers)) {
    if (LIQ_SYMBOL[sym]) checkLiquidations(LIQ_SYMBOL[sym], t.price).catch(() => {});
  }

  const rates = { USD: 1, USDT: 1 };
  for (const [sym, t] of Object.entries(tickers)) rates[sym] = t.price;
  return { rates, tickers };
}

export async function refreshRateCache() {
  try {
    const { rates, tickers } = await fetchFresh();
    _cache = rates;
    _tickers = tickers;
    _expiry = Date.now() + TTL;
    return rates;
  } catch (err) {
    console.error("[rateCache] Refresh failed — keeping stale cache:", err.message);
    return _cache || null;
  }
}

export async function getLiveRates() {
  if (_cache && Date.now() < _expiry) return _cache;
  const fresh = await refreshRateCache();
  return fresh || _cache || null;
}

export function getCachedPrices() {
  return _cache;
}

// Price + 24h change + volume per coin (for /markets/prices and /movers)
export function getCachedTickers() {
  return _tickers;
}