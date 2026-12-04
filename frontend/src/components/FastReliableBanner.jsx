import React from "react";
import { useTranslation } from "react-i18next";
import { useTheme } from "../context/ThemeContext";

const SUPPORT_EMAIL = "support@10xuprundigitalbase.com";

const LOGOS = [
  {
    src: "https://assets.coingecko.com/coins/images/1/small/bitcoin.png",
    alt: "BTC",
    top: 0,
    left: 18,
  },
  {
    src: "https://assets.coingecko.com/coins/images/279/small/ethereum.png",
    alt: "ETH",
    top: 18,
    left: 0,
  },
  {
    src: "https://assets.coingecko.com/coins/images/325/small/Tether.png",
    alt: "USDT",
    top: 22,
    left: 30,
  },
];

export default function FastReliableBanner({ style }) {
  const { t } = useTranslation();
  const { darkMode } = useTheme();
  const textClr = darkMode ? "#f1f5f9" : "#0f172a";
  const muted = darkMode ? "#94a3b8" : "#64748b";

  return (
    <div
      style={{
        position: "relative",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "14px 14px",
        borderRadius: 18,
        background:
          "linear-gradient(135deg, rgba(245,158,11,0.10), rgba(245,158,11,0.02))",
        border: "1px solid rgba(245,158,11,0.2)",
        backdropFilter: "blur(10px)",
        WebkitBackdropFilter: "blur(10px)",
        ...style,
      }}
    >
      <style>{`
        @keyframes frChevron { 0%{transform:translateX(-3px);opacity:.5} 50%{transform:translateX(3px);opacity:1} 100%{transform:translateX(-3px);opacity:.5} }
        @keyframes frPulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.08)} }
      `}</style>

      {/* Overlapping coin logos */}
      <div
        style={{ position: "relative", width: 62, height: 58, flexShrink: 0 }}
      >
        {LOGOS.map((l) => (
          <img
            key={l.alt}
            src={l.src}
            alt={l.alt}
            width={32}
            height={32}
            style={{
              position: "absolute",
              top: l.top,
              left: l.left,
              borderRadius: "50%",
              background: "#fff",
              border: `2px solid ${darkMode ? "#0f172a" : "#fff"}`,
              boxShadow: "0 4px 10px rgba(0,0,0,0.25)",
            }}
          />
        ))}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            flexWrap: "wrap",
          }}
        >
          <span
            style={{
              fontFamily: '"Montserrat",sans-serif',
              fontWeight: 700,
              fontSize: "1rem",
              color: textClr,
            }}
          >
            {t("fast_reliable_title")}
          </span>
          <span
            style={{
              padding: "1px 7px",
              borderRadius: 99,
              background: "linear-gradient(135deg,#dc2626,#f87171)",
              color: "#fff",
              fontSize: "0.58rem",
              fontWeight: 800,
              letterSpacing: "0.06em",
              animation: "frPulse 1.6s ease-in-out infinite",
            }}
          >
            {t("hot_badge")}
          </span>
        </div>
        <a
          href={`mailto:${SUPPORT_EMAIL}`}
          style={{
            display: "inline-block",
            marginTop: 4,
            color: muted,
            fontSize: "clamp(0.68rem, 2.9vw, 0.78rem)",
            textDecoration: "underline",
            textUnderlineOffset: 3,
            overflowWrap: "anywhere",
          }}
        >
          {SUPPORT_EMAIL}
        </a>
      </div>

      {/* Animated chevrons pill */}
      <div
        aria-hidden="true"
        style={{
          flexShrink: 0,
          width: 42,
          height: 30,
          borderRadius: 99,
          background:
            "linear-gradient(90deg, rgba(245,158,11,0) 0%, rgba(245,158,11,0.55) 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          paddingRight: 8,
          color: "#fff",
          fontWeight: 800,
          fontSize: "0.9rem",
          letterSpacing: "-2px",
        }}
      >
        <span style={{ animation: "frChevron 1.2s ease-in-out infinite" }}>
          ›››
        </span>
      </div>
    </div>
  );
}
