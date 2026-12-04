import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Building2,
  Shield,
  FileText,
  Globe,
  Scale,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  ExternalLink,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { FeaturePage, FeatureHero } from "../features/FeatureLayout";

const REGULATORY_BODIES = [
  {
    name: "FinCEN (USA)",
    icon: Building2,
    description: "reg_registered_as_a_money_services_business_",
    status: "reg_status_registered",
    color: "#34d399",
  },
  {
    name: "FCA (UK)",
    icon: Scale,
    description: "reg_authorized_and_regulated_by_the_financia",
    status: "reg_status_authorized",
    color: "#34d399",
  },
  {
    name: "CySEC (Cyprus)",
    icon: Shield,
    description: "reg_licensed_as_a_crypto_asset_services_prov",
    status: "reg_status_licensed",
    color: "#34d399",
  },
  {
    name: "AUSTRAC (Australia)",
    icon: Globe,
    description: "reg_registered_digital_currency_exchange_pro",
    status: "reg_status_registered",
    color: "#34d399",
  },
];

const COMPLIANCE_AREAS = [
  {
    title: "reg_aml_kyc_compliance",
    description: "reg_we_implement_strict_anti_money_launderin",
    requirements: [
      "reg_identity_verification_for_all_users",
      "reg_source_of_funds_documentation_for_high_v",
      "reg_transaction_monitoring_and_reporting",
      "reg_sanctions_screening_against_global_watch",
    ],
  },
  {
    title: "reg_data_protection",
    description: "reg_we_comply_with_global_data_protection_re",
    requirements: [
      "reg_user_data_collected_and_processed_lawful",
      "reg_right_to_access_and_delete_personal_data",
      "reg_data_protection_impact_assessments",
      "reg_encrypted_storage_of_sensitive_informati",
    ],
  },
  {
    title: "reg_financial_crime_prevention",
    description: "reg_we_maintain_robust_systems_to_detect_and",
    requirements: [
      "reg_suspicious_activity_reporting_sar",
      "reg_enhanced_due_diligence_for_high_risk_acc",
      "reg_transaction_monitoring_systems",
      "reg_regular_internal_audits",
    ],
  },
  {
    title: "reg_consumer_protection",
    description: "reg_we_implement_measures_to_protect_consume",
    requirements: [
      "reg_segregated_client_funds_in_cold_storage",
      "reg_clear_fee_disclosure",
      "reg_dispute_resolution_procedures",
      "reg_regular_third_party_security_audits",
    ],
  },
];

const LICENSES = [
  {
    name: "reg_money_services_business_msb",
    number: "31000123456789",
    region: "reg_region_usa",
  },
  {
    name: "reg_crypto_asset_services_provider_casp",
    number: "123/22",
    region: "reg_region_cyprus",
  },
  {
    name: "reg_digital_currency_exchange_dce",
    number: "100123456",
    region: "reg_region_australia",
  },
  {
    name: "reg_virtual_asset_service_provider_vasp",
    number: "VASP-2026-001",
    region: "reg_region_lithuania",
  },
];

export default function RegulatoryInfo() {
  const { t } = useTranslation();
  const { darkMode } = useTheme();
  const [expandedCompliance, setExpandedCompliance] = useState(null);

  const textClr = darkMode ? "#f1f5f9" : "#0f172a";
  const mutedClr = darkMode ? "#64748b" : "#94a3b8";
  const cardBg = darkMode ? "rgba(15,23,42,0.6)" : "rgba(248,250,252,0.8)";
  const border = "rgba(245,158,11,0.18)";

  return (
    <FeaturePage>
      <FeatureHero
        badge={t("legal")}
        title={t("regulatory")}
        highlight={t("information_dot")}
        subtitle={t("regulatory_subtitle")}
        icon={FileText}
      />

      <div
        style={{ maxWidth: 1200, margin: "0 auto", padding: "40px 24px 60px" }}
      >
        {/* Regulatory Bodies */}
        <h2
          style={{
            fontFamily: '"Montserrat",sans-serif',
            fontWeight: 700,
            fontSize: "1.5rem",
            color: textClr,
            marginBottom: 24,
          }}
        >
          {t("regulatory")} <span className="gold-text">{t("oversight")}</span>
        </h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: 20,
            marginBottom: 48,
          }}
        >
          {REGULATORY_BODIES.map((body) => (
            <div
              key={body.name}
              style={{
                background: cardBg,
                border: `1px solid ${border}`,
                borderRadius: 20,
                padding: "20px",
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
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 12,
                    background: `${body.color}20`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <body.icon
                    style={{ width: 20, height: 20, color: body.color }}
                  />
                </div>
                <div>
                  <h3
                    style={{
                      color: textClr,
                      fontSize: "0.95rem",
                      fontWeight: 600,
                    }}
                  >
                    {body.name}
                  </h3>
                  <span style={{ fontSize: "0.7rem", color: body.color }}>
                    {t(body.status)}
                  </span>
                </div>
              </div>
              <p
                style={{ color: mutedClr, fontSize: "0.8rem", lineHeight: 1.5 }}
              >
                {t(body.description)}
              </p>
            </div>
          ))}
        </div>

        {/* Licenses */}
        <h2
          style={{
            fontFamily: '"Montserrat",sans-serif',
            fontWeight: 700,
            fontSize: "1.5rem",
            color: textClr,
            marginBottom: 24,
          }}
        >
          {t("active")} <span className="gold-text">{t("licenses")}</span>
        </h2>
        <div
          style={{
            background: cardBg,
            border: `1px solid ${border}`,
            borderRadius: 20,
            overflow: "hidden",
            marginBottom: 48,
          }}
        >
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${border}` }}>
                <th
                  style={{
                    textAlign: "left",
                    padding: "16px 20px",
                    color: mutedClr,
                    fontSize: "0.75rem",
                    fontWeight: 600,
                  }}
                >
                  {t("license_name")}
                </th>
                <th
                  style={{
                    textAlign: "left",
                    padding: "16px 20px",
                    color: mutedClr,
                    fontSize: "0.75rem",
                    fontWeight: 600,
                  }}
                >
                  {t("registration_number")}
                </th>
                <th
                  style={{
                    textAlign: "left",
                    padding: "16px 20px",
                    color: mutedClr,
                    fontSize: "0.75rem",
                    fontWeight: 600,
                  }}
                >
                  {t("jurisdiction")}
                </th>
              </tr>
            </thead>
            <tbody>
              {LICENSES.map((license, i) => (
                <tr key={i} style={{ borderTop: `1px solid ${border}` }}>
                  <td
                    style={{
                      padding: "14px 20px",
                      color: textClr,
                      fontSize: "0.85rem",
                    }}
                  >
                    {t(license.name)}
                  </td>
                  <td
                    style={{
                      padding: "14px 20px",
                      color: mutedClr,
                      fontSize: "0.85rem",
                      fontFamily: "monospace",
                    }}
                  >
                    {license.number}
                  </td>
                  <td
                    style={{
                      padding: "14px 20px",
                      color: mutedClr,
                      fontSize: "0.85rem",
                    }}
                  >
                    {t(license.region)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Compliance Areas */}
        <h2
          style={{
            fontFamily: '"Montserrat",sans-serif',
            fontWeight: 700,
            fontSize: "1.5rem",
            color: textClr,
            marginBottom: 24,
          }}
        >
          {t("compliance")} &{" "}
          <span className="gold-text">{t("governance")}</span>
        </h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: 20,
            marginBottom: 48,
          }}
        >
          {COMPLIANCE_AREAS.map((area, idx) => (
            <div
              key={t(area.title)}
              style={{
                background: cardBg,
                border: `1px solid ${border}`,
                borderRadius: 20,
                overflow: "hidden",
              }}
            >
              <div style={{ padding: "20px" }}>
                <h3
                  style={{
                    color: textClr,
                    fontSize: "1rem",
                    fontWeight: 600,
                    marginBottom: 8,
                  }}
                >
                  {t(area.title)}
                </h3>
                <p
                  style={{
                    color: mutedClr,
                    fontSize: "0.8rem",
                    lineHeight: 1.5,
                    marginBottom: 12,
                  }}
                >
                  {t(area.description)}
                </p>
                <button
                  onClick={() =>
                    setExpandedCompliance(
                      expandedCompliance === idx ? null : idx,
                    )
                  }
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    background: "transparent",
                    border: "none",
                    color: "#f59e0b",
                    fontSize: "0.75rem",
                    cursor: "pointer",
                    padding: 0,
                  }}
                >
                  {expandedCompliance === idx
                    ? t("show_less")
                    : t("show_requirements")}{" "}
                  <ChevronDown
                    style={{
                      width: 12,
                      height: 12,
                      transform:
                        expandedCompliance === idx
                          ? "rotate(180deg)"
                          : "rotate(0)",
                    }}
                  />
                </button>
                {expandedCompliance === idx && (
                  <ul
                    style={{
                      marginTop: 12,
                      paddingLeft: 20,
                      color: mutedClr,
                      fontSize: "0.75rem",
                      lineHeight: 1.6,
                    }}
                  >
                    {area.requirements.map((req, i) => (
                      <li key={i} style={{ marginBottom: 6 }}>
                        {t(req)}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Regulatory Reports */}
        <h2
          style={{
            fontFamily: '"Montserrat",sans-serif',
            fontWeight: 700,
            fontSize: "1.5rem",
            color: textClr,
            marginBottom: 24,
          }}
        >
          {t("regulatory")} <span className="gold-text">{t("reports")}</span>
        </h2>
        <div
          style={{
            background: cardBg,
            border: `1px solid ${border}`,
            borderRadius: 20,
            padding: "24px",
            marginBottom: 48,
          }}
        >
          <p style={{ color: mutedClr, fontSize: "0.85rem", marginBottom: 16 }}>
            {t("regulatory_reports_desc")}
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <a
              href="#"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "10px 16px",
                background: "rgba(245,158,11,0.1)",
                borderRadius: 12,
                color: "#f59e0b",
                fontSize: "0.8rem",
                textDecoration: "none",
              }}
            >
              <FileText style={{ width: 14, height: 14 }} />{" "}
              {t("annual_report_2025")}
              <ExternalLink style={{ width: 12, height: 12 }} />
            </a>
            <a
              href="#"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "10px 16px",
                background: "rgba(245,158,11,0.1)",
                borderRadius: 12,
                color: "#f59e0b",
                fontSize: "0.8rem",
                textDecoration: "none",
              }}
            >
              <Shield style={{ width: 14, height: 14 }} />{" "}
              {t("security_audit_q1_2026")}
              <ExternalLink style={{ width: 12, height: 12 }} />
            </a>
            <a
              href="#"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "10px 16px",
                background: "rgba(245,158,11,0.1)",
                borderRadius: 12,
                color: "#f59e0b",
                fontSize: "0.8rem",
                textDecoration: "none",
              }}
            >
              <CheckCircle style={{ width: 14, height: 14 }} />{" "}
              {t("proof_of_reserves")}
              <ExternalLink style={{ width: 12, height: 12 }} />
            </a>
          </div>
        </div>

        {/* Contact */}
        <div
          style={{
            textAlign: "center",
            padding: "32px",
            background: cardBg,
            border: `1px solid ${border}`,
            borderRadius: 20,
          }}
        >
          <h3
            style={{
              color: textClr,
              fontSize: "1rem",
              fontWeight: 600,
              marginBottom: 8,
            }}
          >
            {t("regulatory_inquiries")}
          </h3>
          <p style={{ color: mutedClr, fontSize: "0.85rem", marginBottom: 16 }}>
            {t("regulatory_inquiries_desc")}{" "}
            <a
              href="mailto:legal@10xuprundigitalbase.com"
              style={{ color: "#f59e0b", textDecoration: "none" }}
            >
              legal@10xuprundigitalbase.com
            </a>
          </p>
        </div>
      </div>
    </FeaturePage>
  );
}
