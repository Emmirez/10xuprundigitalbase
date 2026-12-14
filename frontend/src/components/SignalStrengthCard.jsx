// frontend/src/components/SignalStrengthCard.jsx
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { BarChart3, AlertTriangle, Info, CheckCircle2 } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import api from "../services/apiService";

// 0–24 weak, 25–49 moderate, 50+ strong
export const signalLevel = (v) =>
  v >= 50 ? "strong" : v >= 25 ? "moderate" : "weak";

export const LEVELS = {
  weak: { color: "#f87171", bg: "rgba(248,113,113,0.12)", Icon: AlertTriangle },
  moderate: { color: "#f59e0b", bg: "rgba(245,158,11,0.12)", Icon: Info },
  strong: { color: "#34d399", bg: "rgba(52,211,153,0.12)", Icon: CheckCircle2 },
};

const pct = (v) => Math.max(0, Math.min(100, Math.round(Number(v) || 0)));

/* ── Compact version for each signal card ── */
export function SignalStrengthMini({ value, style }) {
  const { t } = useTranslation();
  const { darkMode } = useTheme();
  const v = pct(value);
  const level = signalLevel(v);
  const { color } = LEVELS[level];
  const track = darkMode ? "rgba(148,163,184,0.15)" : "rgba(15,23,42,0.08)";

  return (
    <div style={style}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 6,
          fontSize: "0.7rem",
          fontWeight: 700,
        }}
      >
        <span style={{ color }}>{t(`signal_${level}`)}</span>
        <span style={{ color }}>{v}%</span>
      </div>
      <div
        style={{ height: 6, borderRadius: 99, background: track, overflow: "hidden" }}
      >
        <div
          style={{
            width: `${v}%`,
            height: "100%",
            borderRadius: 99,
            background: color,
            transition: "width 0.6s ease",
          }}
        />
      </div>
    </div>
  );
}

/**
 * Dashboard card.
 * - No props: shows the strength of the newest active signal (refreshes every 60s).
 *   Renders nothing when there is no active signal.
 * - preview={{ value }}: renders that value (used in the admin signal form).
 */
export default function SignalStrengthCard({ preview, style }) {
  const { t } = useTranslation();
  const { darkMode } = useTheme();
  const [data, setData] = useState(null);

  useEffect(() => {
    if (preview) return;
    let alive = true;
    const load = () =>
      api
        .get("/signals/strength")
        .then((res) => alive && setData(res.data?.data || null))
        .catch(() => {});
    load();
    const id = setInterval(load, 60000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [preview]);

  const src = preview || data;
  if (!src || src.value === undefined || src.value === null) return null;

  const value = pct(src.value);
  const level = signalLevel(value);
  const { color, bg, Icon } = LEVELS[level];

  const cardBg = darkMode ? "#0f172a" : "#ffffff";
  const border = darkMode ? "rgba(148,163,184,0.12)" : "rgba(15,23,42,0.08)";
  const textClr = darkMode ? "#f1f5f9" : "#0f172a";
  const muted = darkMode ? "#94a3b8" : "#64748b";
  const track = darkMode ? "rgba(148,163,184,0.15)" : "rgba(15,23,42,0.08)";

  const sub = src.symbol
    ? `${src.symbol}${src.signalType ? ` · ${String(src.signalType).toUpperCase()}` : ""}`
    : "";

  return (
    <div
      style={{
        background: cardBg,
        border: `1px solid ${border}`,
        borderRadius: 20,
        padding: "18px 20px",
        ...style,
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
          marginBottom: 14,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              background: bg,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <BarChart3 size={18} color={color} />
          </div>
          <div>
            <div style={{ color: textClr, fontWeight: 700, fontSize: "0.95rem" }}>
              {t("signal_strength_title")}
            </div>
            {sub && (
              <div style={{ color: muted, fontSize: "0.7rem", fontWeight: 600 }}>
                {sub}
              </div>
            )}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span
            style={{
              color: textClr,
              fontWeight: 800,
              fontSize: "1.5rem",
              fontFamily: '"Montserrat",sans-serif',
            }}
          >
            {value}%
          </span>
          <span
            style={{
              padding: "4px 12px",
              borderRadius: 99,
              background: bg,
              border: `1px solid ${color}55`,
              color,
              fontSize: "0.75rem",
              fontWeight: 700,
              whiteSpace: "nowrap",
            }}
          >
            {t(`signal_${level}`)}
          </span>
        </div>
      </div>

      {/* Bar */}
      <div style={{ height: 12, borderRadius: 99, background: track, overflow: "hidden" }}>
        <div
          style={{
            width: `${value}%`,
            height: "100%",
            borderRadius: 99,
            background: `linear-gradient(90deg, ${color}bb, ${color})`,
            boxShadow: `0 0 12px ${color}66`,
            transition: "width 0.6s ease",
          }}
        />
      </div>

      {/* Scale */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginTop: 8,
          color: muted,
          fontSize: "0.68rem",
          fontWeight: 600,
        }}
      >
        <span>{t("signal_scale_weak")}</span>
        <span>{t("signal_scale_moderate")}</span>
        <span>{t("signal_scale_strong")}</span>
      </div>

      {/* Message */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          gap: 8,
          marginTop: 14,
          padding: "10px 12px",
          borderRadius: 12,
          background: bg,
          color: textClr,
          fontSize: "0.8rem",
          lineHeight: 1.5,
        }}
      >
        <Icon size={16} color={color} style={{ flexShrink: 0, marginTop: 2 }} />
        <span>{t(`signal_msg_${level}`)}</span>
      </div>
    </div>
  );
}