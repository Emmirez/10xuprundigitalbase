import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "./AuthContext";
import api from "../services/apiService";

// Everything on the platform is stored in USD. This context converts USD values
// to the user's local currency for display, and converts local amounts that the
// user types back to USD before they are sent to the API.

const STORAGE_KEY = "10xuprundigitalbase-fx";
const MAX_AGE = 6 * 60 * 60 * 1000; // 6 hours

const CurrencyContext = createContext(null);

function readCache() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (saved?.rates && Date.now() - saved.savedAt < MAX_AGE) return saved;
  } catch {
    /* ignore */
  }
  return null;
}

function buildHelpers({ currency, rate, locale }) {
  const toLocal = (usd) => (Number(usd) || 0) * rate;
  const toUSD = (local) => (Number(local) || 0) / rate;

  const fmtCache = {};
  const formatter = (code, opts) => {
    const key = `${code}|${JSON.stringify(opts)}`;
    if (!fmtCache[key]) {
      try {
        fmtCache[key] = new Intl.NumberFormat(locale, { style: "currency", currency: code, ...opts });
      } catch {
        fmtCache[key] = new Intl.NumberFormat("en-US", { style: "currency", currency: code, ...opts });
      }
    }
    return fmtCache[key];
  };

  // Default decimals of the currency (JPY = 0, KWD = 3, EUR = 2 …)
  const baseDigits = formatter(currency, {}).resolvedOptions().maximumFractionDigits;

  /**
   * Format a USD amount in the user's currency.
   * opts.decimals  – fixed number of decimals (default: the currency's own)
   * opts.compact   – 1.2K / 3.4M style
   * opts.signed    – prefix "+" for positive values
   */
  const money = (usd, opts = {}) => {
    const value = toLocal(usd);
    // Currencies without minor units (JPY, KRW …) don't show ".00"
    const digits =
      opts.decimals === undefined
        ? baseDigits
        : baseDigits === 0 && opts.decimals <= 2
          ? 0
          : opts.decimals;
    const text = formatter(currency, {
      minimumFractionDigits: opts.compact ? 0 : digits,
      maximumFractionDigits: opts.compact ? 1 : digits,
      ...(opts.compact ? { notation: "compact" } : {}),
    }).format(opts.abs ? Math.abs(value) : value);
    return opts.signed && value > 0 ? `+${text}` : text;
  };

  /** Format a value that is already in the local currency */
  const moneyLocal = (local, opts = {}) =>
    formatter(currency, {
      minimumFractionDigits: opts.decimals ?? baseDigits,
      maximumFractionDigits: opts.decimals ?? baseDigits,
    }).format(Number(local) || 0);

  /** Always format in US dollars (used for "≈ $X" hints) */
  const usd = (usdValue, decimals = 2) =>
    formatter("USD", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(
      Number(usdValue) || 0,
    );

  /** A round step in local currency for +/- buttons (≈ usdStep dollars) */
  const stepFor = (usdStep = 100) => {
    const x = toLocal(usdStep);
    if (!x) return usdStep;
    const p = 10 ** Math.floor(Math.log10(x));
    const n = x / p;
    return (n < 1.5 ? 1 : n < 3.5 ? 2 : n < 7.5 ? 5 : 10) * p;
  };

  /** Round a local amount for display inside an input */
  const inputValue = (usdAmount) => Math.round(toLocal(usdAmount) * 100) / 100;

  const symbol =
    formatter(currency, {}).formatToParts(0).find((p) => p.type === "currency")?.value || currency;

  return {
    currency,
    rate,
    isUSD: currency === "USD",
    symbol,
    toLocal,
    toUSD,
    money,
    moneyLocal,
    usd,
    stepFor,
    inputValue,
  };
}

export function CurrencyProvider({ children }) {
  const { user } = useAuth();
  const { i18n } = useTranslation();
  const [fx, setFx] = useState(readCache);

  useEffect(() => {
    if (fx) return;
    let cancelled = false;
    api
      .get("/fx")
      .then((res) => {
        const data = res.data?.data;
        if (!cancelled && data?.rates) {
          const saved = { rates: data.rates, updatedAt: data.updatedAt, savedAt: Date.now() };
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
          } catch {
            /* ignore */
          }
          setFx(saved);
        }
      })
      .catch(() => {
        /* rates unavailable → amounts stay in USD */
      });
    return () => {
      cancelled = true;
    };
  }, [fx]);

  const wanted = String(user?.currency || "USD").toUpperCase();
  const rate = fx?.rates?.[wanted];
  // Fall back to USD if the rate for the user's currency isn't available yet
  const currency = rate ? wanted : "USD";
  const locale = i18n.resolvedLanguage || i18n.language || "en";

  const value = useMemo(
    () => ({
      ...buildHelpers({ currency, rate: rate || 1, locale }),
      ratesUpdatedAt: fx?.updatedAt || null,
      ready: !!fx,
    }),
    [currency, rate, locale, fx],
  );

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

const USD_FALLBACK = { ...buildHelpers({ currency: "USD", rate: 1, locale: "en" }), ratesUpdatedAt: null, ready: true };

/** Use inside the user dashboard. Outside the provider it behaves as plain USD. */
export const useCurrency = () => useContext(CurrencyContext) || USD_FALLBACK;