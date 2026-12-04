import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ShieldAlert,
  Ban,
  MessageCircle,
  LogOut,
  TrendingUp,
  Sun,
  Moon,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

// Shown instead of the whole dashboard when an admin suspends or blocks the account.
export default function AccountRestricted() {
  const { user, logout, refreshUser } = useAuth();
  const { darkMode, setDarkMode } = useTheme();
  const toggleTheme = () => setDarkMode((d) => !d);
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();

  const isBanned = user?.status === "banned";
  const accent = isBanned ? "#f87171" : "#f59e0b";
  const accentSoft = isBanned ? "rgba(248,113,113," : "rgba(245,158,11,";
  const Icon = isBanned ? Ban : ShieldAlert;

  const pageBg = darkMode ? "#020617" : "#f1f5f9";
  const cardBg = darkMode ? "rgba(15,23,42,0.9)" : "rgba(255,255,255,0.98)";
  const textClr = darkMode ? "#f1f5f9" : "#0f172a";
  const muted = darkMode ? "#94a3b8" : "#64748b";
  const border = darkMode ? "rgba(245,158,11,0.15)" : "rgba(0,0,0,0.08)";

  // Re-check every 30s (and when the tab regains focus) so a reactivated
  // account goes straight back to the dashboard.
  useEffect(() => {
    refreshUser();
    const iv = setInterval(refreshUser, 30_000);
    const onFocus = () => refreshUser();
    window.addEventListener("focus", onFocus);
    return () => {
      clearInterval(iv);
      window.removeEventListener("focus", onFocus);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const changedAt = user?.statusChangedAt
    ? new Date(user.statusChangedAt).toLocaleDateString(
        i18n.resolvedLanguage || i18n.language || "en",
        { year: "numeric", month: "long", day: "numeric" },
      )
    : null;

  const openSupport = () => {
    const siq = window.$zoho?.salesiq;
    if (siq?.floatwindow?.visible) {
      siq.floatwindow.visible("show");
    } else {
      navigate("/contact");
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: pageBg,
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Minimal header: logo, theme, logout */}
      <header
        style={{
          height: 64,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 16px",
          borderBottom: `1px solid ${border}`,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            minWidth: 0,
          }}
        >
          <img
            src="/android-chrome-192x192.png"
            alt="10xUprunDigitalBase"
            style={{
              width: 36,
              height: 36,
              flexShrink: 0,
              objectFit: "contain",
            }}
          />
          <span
            style={{
              fontFamily: '"Montserrat",sans-serif',
              fontWeight: 700,
              fontSize: "0.95rem",
              color: textClr,
              whiteSpace: "nowrap",
            }}
          >
            10xUprun<span style={{ color: "#f59e0b" }}>Digital</span>Base
          </span>
        </div>
        <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Theme"
            style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              border: `1px solid ${border}`,
              background: "transparent",
              color: muted,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            {darkMode ? (
              <Sun style={{ width: 16, height: 16 }} />
            ) : (
              <Moon style={{ width: 16, height: 16 }} />
            )}
          </button>
          <button
            type="button"
            onClick={handleLogout}
            aria-label={t("log_out")}
            title={t("log_out")}
            style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              border: `1px solid ${border}`,
              background: "transparent",
              color: muted,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <LogOut style={{ width: 16, height: 16 }} />
          </button>
        </div>
      </header>

      {/* Notice */}
      <main
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "32px 16px 100px",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 560,
            background: cardBg,
            border: `1px solid ${accentSoft}0.3)`,
            borderRadius: 22,
            overflow: "hidden",
            boxShadow: `0 20px 50px ${accentSoft}0.08)`,
          }}
        >
          <div style={{ height: 4, background: accent }} />
          <div style={{ padding: "32px 24px 28px", textAlign: "center" }}>
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: "50%",
                background: `${accentSoft}0.12)`,
                border: `2px solid ${accentSoft}0.4)`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 18px",
              }}
            >
              <Icon style={{ width: 32, height: 32, color: accent }} />
            </div>

            <h1
              style={{
                fontFamily: '"Montserrat",sans-serif',
                fontWeight: 800,
                fontSize: "clamp(1.3rem,4.5vw,1.7rem)",
                color: textClr,
                margin: "0 0 10px",
                lineHeight: 1.25,
              }}
            >
              {isBanned
                ? t("account_blocked_title")
                : t("account_suspended_title")}
            </h1>
            <p
              style={{
                color: muted,
                fontSize: "0.9rem",
                lineHeight: 1.6,
                margin: "0 0 22px",
              }}
            >
              {isBanned
                ? t("account_blocked_desc")
                : t("account_suspended_desc")}
            </p>

            {user?.statusReason && (
              <div
                style={{
                  textAlign: "left",
                  background: `${accentSoft}0.06)`,
                  border: `1px solid ${accentSoft}0.2)`,
                  borderRadius: 14,
                  padding: "14px 16px",
                  marginBottom: 22,
                }}
              >
                <div
                  style={{
                    color: accent,
                    fontSize: "0.7rem",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                    marginBottom: 6,
                  }}
                >
                  {t("restriction_reason")}
                </div>
                <div
                  style={{
                    color: textClr,
                    fontSize: "0.9rem",
                    lineHeight: 1.6,
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                  }}
                >
                  {user.statusReason}
                </div>
                {changedAt && (
                  <div
                    style={{ color: muted, fontSize: "0.72rem", marginTop: 8 }}
                  >
                    {t("restriction_date", { date: changedAt })}
                  </div>
                )}
              </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <button
                type="button"
                className="gold-btn"
                onClick={openSupport}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  padding: "12px 20px",
                  borderRadius: 12,
                  border: "none",
                  fontWeight: 700,
                  fontSize: "0.9rem",
                  cursor: "pointer",
                }}
              >
                <MessageCircle style={{ width: 16, height: 16 }} />
                {t("contact_support")}
              </button>
              <button
                type="button"
                onClick={handleLogout}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  padding: "11px 20px",
                  borderRadius: 12,
                  border: `1px solid ${border}`,
                  background: "transparent",
                  color: textClr,
                  fontWeight: 600,
                  fontSize: "0.88rem",
                  cursor: "pointer",
                }}
              >
                <LogOut style={{ width: 15, height: 15 }} />
                {t("log_out")}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
