import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Shield,
  Zap,
  DollarSign,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { FeaturePage, FeatureHero } from "../features/FeatureLayout";

const RISK_CATEGORIES = [
  {
    title: "risk_market_risk",
    icon: TrendingDown,
    description: "risk_cryptocurrency_markets_are_highly_volati",
    risks: [
      "risk_prices_can_drop_50_or_more_in_a_single_d",
      "risk_market_manipulation_and_whale_movements",
      "risk_low_liquidity_in_smaller_altcoins",
      "risk_news_and_social_media_impact_on_prices",
    ],
    color: "#f87171",
  },
  {
    title: "risk_leverage_risk",
    icon: TrendingUp,
    description: "risk_trading_with_leverage_amplifies_both_gai",
    risks: [
      "risk_liquidation_risk_if_margin_requirements_",
      "risk_exponential_losses_in_volatile_markets",
      "risk_margin_calls_require_additional_funds",
      "risk_stop_losses_may_not_execute_during_extre",
    ],
    color: "#f59e0b",
  },
  {
    title: "risk_security_risk",
    icon: Shield,
    description: "risk_despite_robust_security_measures_no_syst",
    risks: [
      "risk_phishing_attacks_targeting_accounts",
      "risk_api_key_vulnerabilities",
      "risk_sim_swapping_attacks",
      "risk_smart_contract_risks_in_defi_products",
    ],
    color: "#60a5fa",
  },
  {
    title: "risk_regulatory_risk",
    icon: AlertTriangle,
    description: "risk_cryptocurrency_regulations_vary_by_juris",
    risks: [
      "risk_sudden_trading_restrictions_in_your_regi",
      "risk_tax_implications_on_trading_activities",
      "risk_compliance_requirements_may_change",
      "risk_potential_exchange_closures_in_certain_j",
    ],
    color: "#a78bfa",
  },
  {
    title: "risk_technical_risk",
    icon: Zap,
    description: "risk_platforms_and_blockchain_networks_can_ex",
    risks: [
      "risk_network_congestion_causing_delays",
      "risk_smart_contract_bugs_or_exploits",
      "risk_exchange_downtime_during_peak_trading",
      "risk_software_bugs_affecting_order_execution",
    ],
    color: "#34d399",
  },
  {
    title: "risk_liquidity_risk",
    icon: DollarSign,
    description: "risk_some_trading_pairs_may_have_insufficient",
    risks: [
      "risk_difficulty_exiting_large_positions",
      "risk_wider_spreads_in_low_liquidity_pairs",
      "risk_slippage_on_market_orders",
      "risk_delayed_order_execution",
    ],
    color: "#14b8a6",
  },
];

const RISK_DISCLAIMERS = [
  "risk_disc_cryptocurrency_trading_is_not_suitable_f",
  "risk_disc_past_performance_does_not_guarantee_futu",
  "risk_disc_10xuprundigitalbase_does_not_provide_inv",
  "risk_disc_you_should_only_trade_with_funds_you_can",
  "risk_disc_tax_laws_regarding_cryptocurrency_tradin",
];

export default function RiskDisclosure() {
  const { t } = useTranslation();
  const { darkMode } = useTheme();
  const [expandedRisk, setExpandedRisk] = useState(null);

  const textClr = darkMode ? "#f1f5f9" : "#0f172a";
  const mutedClr = darkMode ? "#64748b" : "#94a3b8";
  const cardBg = darkMode ? "rgba(15,23,42,0.6)" : "rgba(248,250,252,0.8)";
  const border = "rgba(245,158,11,0.18)";

  return (
    <FeaturePage>
      <FeatureHero
        badge={t("legal")}
        title={t("risk")}
        highlight={t("disclosure_dot")}
        subtitle={t("risk_subtitle")}
        icon={AlertTriangle}
      />

      <div
        style={{ maxWidth: 1200, margin: "0 auto", padding: "40px 24px 60px" }}
      >
        {/* Warning Banner */}
        <div
          style={{
            background: "rgba(239,68,68,0.1)",
            borderLeft: `4px solid #f87171`,
            borderRadius: 12,
            padding: "20px",
            marginBottom: 40,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginBottom: 12,
            }}
          >
            <AlertTriangle
              style={{ width: 24, height: 24, color: "#f87171" }}
            />
            <h3 style={{ color: textClr, fontSize: "1rem", fontWeight: 700 }}>
              {t("important_risk_warning")}
            </h3>
          </div>
          <p style={{ color: mutedClr, fontSize: "0.9rem", lineHeight: 1.6 }}>
            {t("risk_warning_text")}
          </p>
        </div>

        {/* Risk Categories */}
        <h2
          style={{
            fontFamily: '"Montserrat",sans-serif',
            fontWeight: 700,
            fontSize: "1.5rem",
            color: textClr,
            marginBottom: 24,
          }}
        >
          {t("key")} <span className="gold-text">{t("risks")}</span>
        </h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: 20,
            marginBottom: 48,
          }}
        >
          {RISK_CATEGORIES.map((risk, idx) => (
            <div
              key={t(risk.title)}
              style={{
                background: cardBg,
                border: `1px solid ${border}`,
                borderRadius: 20,
                overflow: "hidden",
              }}
            >
              <div style={{ padding: "20px" }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    marginBottom: 12,
                  }}
                >
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 12,
                      background: `${risk.color}20`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <risk.icon
                      style={{ width: 20, height: 20, color: risk.color }}
                    />
                  </div>
                  <h3
                    style={{
                      color: textClr,
                      fontSize: "1rem",
                      fontWeight: 600,
                    }}
                  >
                    {t(risk.title)}
                  </h3>
                </div>
                <p
                  style={{
                    color: mutedClr,
                    fontSize: "0.85rem",
                    lineHeight: 1.5,
                    marginBottom: 12,
                  }}
                >
                  {t(risk.description)}
                </p>
                <button
                  onClick={() =>
                    setExpandedRisk(expandedRisk === idx ? null : idx)
                  }
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    background: "transparent",
                    border: "none",
                    color: risk.color,
                    fontSize: "0.75rem",
                    cursor: "pointer",
                    padding: 0,
                  }}
                >
                  {expandedRisk === idx ? t("show_less") : t("show_more")}{" "}
                  <ChevronDown
                    style={{
                      width: 12,
                      height: 12,
                      transform:
                        expandedRisk === idx ? "rotate(180deg)" : "rotate(0)",
                    }}
                  />
                </button>
                {expandedRisk === idx && (
                  <ul
                    style={{
                      marginTop: 12,
                      paddingLeft: 20,
                      color: mutedClr,
                      fontSize: "0.8rem",
                      lineHeight: 1.6,
                    }}
                  >
                    {risk.risks.map((r, i) => (
                      <li key={i} style={{ marginBottom: 6 }}>
                        {t(r)}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Disclaimers */}
        <h2
          style={{
            fontFamily: '"Montserrat",sans-serif',
            fontWeight: 700,
            fontSize: "1.5rem",
            color: textClr,
            marginBottom: 24,
          }}
        >
          {t("important")} <span className="gold-text">{t("disclaimers")}</span>
        </h2>
        <div
          style={{
            background: cardBg,
            border: `1px solid ${border}`,
            borderRadius: 20,
            padding: "24px",
            marginBottom: 40,
          }}
        >
          <ul
            style={{
              color: mutedClr,
              fontSize: "0.9rem",
              lineHeight: 1.8,
              paddingLeft: 20,
            }}
          >
            {RISK_DISCLAIMERS.map((disclaimer, i) => (
              <li key={i} style={{ marginBottom: 12 }}>
                {t(disclaimer)}
              </li>
            ))}
          </ul>
        </div>

        {/* Acknowledgment */}
        <div
          style={{
            background: "rgba(245,158,11,0.05)",
            border: `1px solid rgba(245,158,11,0.2)`,
            borderRadius: 20,
            padding: "24px",
            textAlign: "center",
          }}
        >
          <h3
            style={{
              color: textClr,
              fontSize: "1rem",
              fontWeight: 600,
              marginBottom: 12,
            }}
          >
            {t("acknowledgment_title")}
          </h3>
          <p style={{ color: mutedClr, fontSize: "0.85rem", lineHeight: 1.6 }}>
            {t("acknowledgment_line_1")}
            <br />
            {t("acknowledgment_line_2")}
            <br />
            {t("acknowledgment_line_3")}
            <br />
            {t("acknowledgment_line_4")}
          </p>
        </div>
      </div>
    </FeaturePage>
  );
}
