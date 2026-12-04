import React, { useEffect, useRef, memo } from "react";
import { useTranslation } from "react-i18next";
import { useTheme } from "../context/ThemeContext";

// TradingView "Ticker Tape" widget: moving strip of live prices with logos.
const SYMBOLS = [
  { proName: "BITSTAMP:BTCUSD", title: "Bitcoin" },
  { proName: "BITSTAMP:ETHUSD", title: "Ethereum" },
  { proName: "FOREXCOM:SPXUSD", title: "S&P 500" },
  { proName: "FOREXCOM:NSXUSD", title: "US 100" },
  { proName: "FX_IDC:EURUSD", title: "EUR/USD" },
  { proName: "OANDA:XAUUSD", title: "Gold" },
  { proName: "BINANCE:SOLUSDT", title: "Solana" },
  { proName: "BINANCE:BNBUSDT", title: "BNB" },
];

// TradingView supports a fixed set of locales
const TV_LOCALES = {
  en: "en", es: "es", pt: "br", fr: "fr", de: "de_DE", it: "it", nl: "nl_NL",
  tr: "tr", ru: "ru", ar: "ar_AE", hi: "in", zh: "zh_CN", ja: "ja", ko: "kr",
};

function TradingViewTicker({ style }) {
  const box = useRef(null);
  const { darkMode } = useTheme();
  const { i18n } = useTranslation();
  const lang = (i18n.resolvedLanguage || i18n.language || "en").slice(0, 2);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    el.innerHTML = '<div class="tradingview-widget-container__widget"></div>';
    const script = document.createElement("script");
    script.src =
      "https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js";
    script.async = true;
    script.type = "text/javascript";
    script.innerHTML = JSON.stringify({
      symbols: SYMBOLS,
      showSymbolLogo: true,
      isTransparent: true,
      displayMode: "adaptive",
      colorTheme: darkMode ? "dark" : "light",
      locale: TV_LOCALES[lang] || "en",
    });
    el.appendChild(script);
    return () => {
      el.innerHTML = "";
    };
  }, [darkMode, lang]);

  return (
    <div
      style={{
        borderRadius: 14,
        overflow: "hidden",
        border: `1px solid ${darkMode ? "rgba(245,158,11,0.15)" : "rgba(0,0,0,0.08)"}`,
        background: darkMode ? "rgba(15,23,42,0.6)" : "rgba(255,255,255,0.8)",
        minHeight: 46,
        ...style,
      }}
    >
      <div className="tradingview-widget-container" ref={box} />
    </div>
  );
}

export default memo(TradingViewTicker);