import express from "express";
import { getFxRates } from "../utils/fxRates.js";
import { SUPPORTED_CURRENCIES } from "../utils/countryCurrency.js";

const router = express.Router();

// GET /api/fx  →  { base: "USD", rates: { EUR: 0.92, ARS: 1050, ... }, updatedAt, currencies }
router.get("/", async (req, res) => {
  try {
    const fx = await getFxRates();
    // Only send the currencies the platform supports (keeps the payload small)
    const rates = { USD: 1 };
    SUPPORTED_CURRENCIES.forEach((code) => {
      if (fx.rates?.[code]) rates[code] = fx.rates[code];
    });
    res.set("Cache-Control", "public, max-age=1800");
    res.json({
      success: true,
      data: {
        base: "USD",
        rates,
        updatedAt: fx.updatedAt,
        currencies: SUPPORTED_CURRENCIES,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: "Exchange rates unavailable" });
  }
});

export default router;