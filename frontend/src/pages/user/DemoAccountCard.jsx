import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { GraduationCap, Play } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import api from "../../services/apiService";

// Demo balance is stored in USD and shown in the demo account's locked currency
const fmtDemo = (usd, currency, rate, locale) => {
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format((Number(usd) || 0) * rate);
  } catch {
    return `$${(Number(usd) || 0).toFixed(2)}`;
  }
};

export default function DemoAccountCard() {
  const { t, i18n } = useTranslation();
  const { darkMode } = useTheme();
  const navigate = useNavigate();
  const [balance, setBalance] = useState(null);
  const [fx, setFx] = useState({ currency: "USD", rate: 1 });

  const textClr = darkMode ? "#f1f5f9" : "#0f172a";
  const mutedClr = darkMode ? "#94a3b8" : "#64748b";

  useEffect(() => {
    let alive = true;
    api
      .get("/demo-trading/stats")
      .then((res) => {
        const st = res.data?.data?.stats;
        if (!alive) return;
        setBalance(typeof st?.balance === "number" ? st.balance : 100000);
        setFx({ currency: st?.currency || "USD", rate: st?.fxRate || 1 });
      })
      .catch(() => alive && setBalance(100000));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div
      style={{
        position: "relative",
        overflow: "hidden",
        borderRadius: 22,
        padding: "22px 24px",
        background:
          "linear-gradient(135deg, rgba(245,158,11,0.08), rgba(245,158,11,0.02))",
        border: "1px solid rgba(245,158,11,0.18)",
      }}
    >
      <style>{`
        .demo-card-inner{display:flex;align-items:center;justify-content:space-between;gap:18px;flex-wrap:wrap;}
        @media (max-width:640px){
          .demo-card-inner{flex-direction:column;text-align:center;}
          .demo-card-info{flex-direction:column;}
          .demo-card-btn{width:100%;justify-content:center;}
        }
      `}</style>

      {/* soft gold glow, same feel as the welcome banner */}
      <div
        style={{
          position: "absolute",
          width: 200,
          height: 200,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(245,158,11,0.14), transparent 70%)",
          top: -90,
          right: -60,
          pointerEvents: "none",
        }}
      />

      <div className="demo-card-inner" style={{ position: "relative" }}>
        <div
          className="demo-card-info"
          style={{ display: "flex", alignItems: "center", gap: 16 }}
        >
          <div
            style={{
              width: 54,
              height: 54,
              borderRadius: 16,
              background: "linear-gradient(135deg,#d97706,#f59e0b)",
              boxShadow: "0 4px 14px rgba(245,158,11,0.3)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <GraduationCap style={{ width: 26, height: 26, color: "#fff" }} />
          </div>
          <div>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "2px 10px",
                borderRadius: 99,
                background: "rgba(245,158,11,0.12)",
                border: "1px solid rgba(245,158,11,0.25)",
                color: "#f59e0b",
                fontSize: "0.65rem",
                fontWeight: 700,
                letterSpacing: "0.5px",
                marginBottom: 6,
              }}
            >
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  background: "#34d399",
                }}
              />
              {t("demo")}
            </div>
            <div
              style={{
                fontFamily: '"Playfair Display",serif',
                fontWeight: 700,
                fontSize: "1.25rem",
                lineHeight: 1.25,
                color: textClr,
              }}
            >
              {t("demo_account_active")}
            </div>
            <div style={{ marginTop: 4, fontSize: "0.85rem", color: mutedClr }}>
              {t("demoBalance")}:{" "}
              <span
                style={{
                  fontWeight: 700,
                  color: "#f59e0b",
                  fontFamily: "monospace",
                }}
              >
                {balance === null
                  ? "…"
                  : fmtDemo(
                      balance,
                      fx.currency,
                      fx.rate,
                      i18n.resolvedLanguage || i18n.language || "en-US",
                    )}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="gold-btn demo-card-btn"
          onClick={() => navigate("/demo")}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "11px 22px",
            borderRadius: 12,
            border: "none",
            fontWeight: 700,
            fontSize: "0.85rem",
            cursor: "pointer",
          }}
        >
          <Play style={{ width: 15, height: 15 }} />
          {t("switch_to_demo_trading")}
        </button>
      </div>
    </div>
  );
}