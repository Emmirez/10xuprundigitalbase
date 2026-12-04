import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  TrendingUp,
  TrendingDown,
  Zap,
  Shield,
  DollarSign,
  Calendar,
  Activity,
  Target,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import {
  FeaturePage,
  FeatureHero,
  StatCard,
  FeatureCard,
  CTABanner,
} from "../features/FeatureLayout";

const FEATURES = [
  {
    icon: Zap,
    title: "opt_call_put_options",
    desc: "opt_trade_both_call_and_put_options_on_major",
  },
  {
    icon: Shield,
    title: "opt_european_style_options",
    desc: "opt_exercise_only_at_expiration_for_predicta",
  },
  {
    icon: Calendar,
    title: "opt_multiple_expiries",
    desc: "opt_choose_from_weekly_monthly_and_quarterly",
  },
  {
    icon: Target,
    title: "opt_cash_settled",
    desc: "opt_all_options_are_cash_settled_in_usdt_wit",
  },
  {
    icon: DollarSign,
    title: "opt_competitive_premiums",
    desc: "opt_benefit_from_deep_liquidity_and_tight_bi",
  },
  {
    icon: Activity,
    title: "opt_advanced_greeks",
    desc: "opt_access_real_time_delta_gamma_theta_and_v",
  },
];

const STATS = [
  {
    value: "24/7",
    label: "opt_trading_hours",
    icon: Activity,
    color: "#f59e0b",
  },
  { value: "1H-3M", label: "opt_expiries", icon: Calendar, color: "#34d399" },
  {
    value: "0.05%",
    label: "opt_options_fee",
    icon: DollarSign,
    color: "#60a5fa",
  },
  { value: "50+", label: "opt_pairs", icon: TrendingUp, color: "#a78bfa" },
];

export default function Options() {
  const { t } = useTranslation();
  const { darkMode } = useTheme();
  const [optionType, setOptionType] = useState("call");
  const [strike, setStrike] = useState("");
  const [expiry, setExpiry] = useState("weekly");
  const [premium, setPremium] = useState("");

  const textClr = darkMode ? "#f1f5f9" : "#0f172a";
  const mutedClr = darkMode ? "#64748b" : "#94a3b8";
  const border = "rgba(245,158,11,0.18)";

  return (
    <FeaturePage>
      <FeatureHero
        badge={t("options_trading")}
        title={t("options_trading_title")}
        highlight={t("strategic")}
        subtitle={t("options_subtitle")}
        icon={Activity}
      />

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "40px 24px 0" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 16,
            marginBottom: 48,
          }}
        >
          {STATS.map((s) => (
            <StatCard key={s.label} {...s} label={t(s.label)} />
          ))}
        </div>

        {/* Options Builder */}
        <div
          style={{
            background: darkMode
              ? "rgba(15,23,42,0.8)"
              : "rgba(255,255,255,0.95)",
            border: `1px solid ${border}`,
            borderRadius: 20,
            padding: "24px",
            marginBottom: 48,
          }}
        >
          <h3
            style={{
              color: textClr,
              fontWeight: 700,
              fontSize: "1.2rem",
              marginBottom: 20,
              fontFamily: '"Montserrat",sans-serif',
            }}
          >
            {t("options_strategy_builder")}
          </h3>

          <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
            <button
              onClick={() => setOptionType("call")}
              style={{
                flex: 1,
                padding: "12px",
                borderRadius: 12,
                border: `1px solid ${optionType === "call" ? "#f59e0b" : border}`,
                background:
                  optionType === "call"
                    ? "rgba(245,158,11,0.15)"
                    : "transparent",
                color: optionType === "call" ? "#34d399" : mutedClr,
                fontWeight: 700,
              }}
            >
              📈 {t("call_option")}
            </button>
            <button
              onClick={() => setOptionType("put")}
              style={{
                flex: 1,
                padding: "12px",
                borderRadius: 12,
                border: `1px solid ${optionType === "put" ? "#f59e0b" : border}`,
                background:
                  optionType === "put"
                    ? "rgba(245,158,11,0.15)"
                    : "transparent",
                color: optionType === "put" ? "#f87171" : mutedClr,
                fontWeight: 700,
              }}
            >
              📉 {t("put_option")}
            </button>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: 20,
            }}
          >
            <div>
              <label
                style={{
                  color: mutedClr,
                  fontSize: "0.78rem",
                  display: "block",
                  marginBottom: 6,
                }}
              >
                {t("strike_price_usdt")}
              </label>
              <input
                type="number"
                value={strike}
                onChange={(e) => setStrike(e.target.value)}
                placeholder="e.g., 90000"
                style={{
                  width: "100%",
                  background: darkMode
                    ? "rgba(15,23,42,0.6)"
                    : "rgba(248,250,252,0.9)",
                  border: `1px solid ${border}`,
                  borderRadius: 12,
                  padding: "10px",
                  color: textClr,
                }}
              />
            </div>
            <div>
              <label
                style={{
                  color: mutedClr,
                  fontSize: "0.78rem",
                  display: "block",
                  marginBottom: 6,
                }}
              >
                {t("expiry")}
              </label>
              <select
                value={expiry}
                onChange={(e) => setExpiry(e.target.value)}
                style={{
                  width: "100%",
                  background: darkMode
                    ? "rgba(15,23,42,0.6)"
                    : "rgba(248,250,252,0.9)",
                  border: `1px solid ${border}`,
                  borderRadius: 12,
                  padding: "10px",
                  color: textClr,
                }}
              >
                <option value="weekly">{t("weekly_7_days")}</option>
                <option value="monthly">{t("monthly_30_days")}</option>
                <option value="quarterly">{t("quarterly_90_days")}</option>
              </select>
            </div>
            <div>
              <label
                style={{
                  color: mutedClr,
                  fontSize: "0.78rem",
                  display: "block",
                  marginBottom: 6,
                }}
              >
                {t("premium_usdt")}
              </label>
              <input
                type="number"
                value={premium}
                onChange={(e) => setPremium(e.target.value)}
                placeholder={t("option_price")}
                style={{
                  width: "100%",
                  background: darkMode
                    ? "rgba(15,23,42,0.6)"
                    : "rgba(248,250,252,0.9)",
                  border: `1px solid ${border}`,
                  borderRadius: 12,
                  padding: "10px",
                  color: textClr,
                }}
              />
            </div>
          </div>

          {strike && premium && (
            <div
              style={{
                marginTop: 24,
                padding: "16px",
                background: "rgba(245,158,11,0.06)",
                borderRadius: 12,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: 8,
                }}
              >
                <span style={{ color: mutedClr }}>{t("breakeven_price")}</span>
                <span style={{ color: "#f59e0b", fontWeight: 600 }}>
                  $
                  {(
                    parseFloat(strike) +
                    (optionType === "call"
                      ? parseFloat(premium)
                      : -parseFloat(premium))
                  ).toFixed(2)}
                </span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: mutedClr }}>{t("max_loss")}</span>
                <span style={{ color: "#f87171", fontWeight: 600 }}>
                  ${premium} ({t("premium_paid")})
                </span>
              </div>
            </div>
          )}
        </div>

        <h2
          style={{
            fontFamily: '"Montserrat",sans-serif',
            fontWeight: 700,
            fontSize: "1.5rem",
            color: textClr,
            marginBottom: 20,
          }}
        >
          {t("why_trade_options_on")}{" "}
          <span className="gold-text">10xUprunDigitalBase</span>
        </h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: 16,
            marginBottom: 60,
          }}
        >
          {FEATURES.map((f) => (
            <FeatureCard
              key={f.title}
              {...f}
              title={t(f.title)}
              desc={t(f.desc)}
            />
          ))}
        </div>
      </div>
      <CTABanner
        title={t("start_options_trading")}
        subtitle={t("start_options_trading_subtitle")}
      />
    </FeaturePage>
  );
}
