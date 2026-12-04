import React from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowLeft } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

/**
 * Glassy pill "Back" button used at the top of dashboard pages.
 * - `to`: route to go to (default: previous page)
 * - `label`: text (default: t("back"))
 * - `style`: extra styles for the wrapper (e.g. marginBottom)
 */
export default function BackButton({ to, label, style }) {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const { darkMode } = useTheme();
  const isRTL = (i18n.dir?.() || document.documentElement.dir) === "rtl";

  return (
    <>
      <style>{`
        .back-pill{
          display:inline-flex;align-items:center;gap:10px;
          padding:5px 16px 5px 5px;border-radius:999px;cursor:pointer;
          backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);
          transition:border-color .2s ease, background .2s ease, transform .2s ease, box-shadow .2s ease;
        }
        .back-pill[dir="rtl"]{padding:5px 5px 5px 16px;}
        .back-pill .back-pill-icon{
          width:30px;height:30px;border-radius:50%;
          display:flex;align-items:center;justify-content:center;flex-shrink:0;
          background:linear-gradient(135deg,rgba(245,158,11,0.22),rgba(217,119,6,0.12));
          border:1px solid rgba(245,158,11,0.35);
          color:#f59e0b;
          transition:background .2s ease, color .2s ease, transform .2s ease;
        }
        .back-pill:hover{
          border-color:rgba(245,158,11,0.45)!important;
          box-shadow:0 6px 20px rgba(245,158,11,0.12);
          transform:translateY(-1px);
        }
        .back-pill:hover .back-pill-icon{
          background:linear-gradient(135deg,#d97706,#f59e0b);
          color:#020617;
          transform:translateX(-2px);
        }
        .back-pill[dir="rtl"]:hover .back-pill-icon{transform:translateX(2px);}
        .back-pill:active{transform:translateY(0) scale(0.98);}
        .back-pill:focus-visible{outline:2px solid rgba(245,158,11,0.6);outline-offset:2px;}
      `}</style>
      <button
        type="button"
        className="back-pill"
        dir={isRTL ? "rtl" : "ltr"}
        onClick={() => (to ? navigate(to) : navigate(-1))}
        style={{
          background: darkMode
            ? "rgba(255,255,255,0.04)"
            : "rgba(255,255,255,0.6)",
          border: `1px solid ${
            darkMode ? "rgba(245,158,11,0.18)" : "rgba(0,0,0,0.08)"
          }`,
          color: darkMode ? "#e2e8f0" : "#0f172a",
          fontSize: "0.82rem",
          fontWeight: 600,
          letterSpacing: "0.01em",
          marginBottom: 20,
          ...style,
        }}
      >
        <span className="back-pill-icon">
          <ArrowLeft
            style={{
              width: 15,
              height: 15,
              transform: isRTL ? "scaleX(-1)" : "none",
            }}
          />
        </span>
        {label || t("back")}
      </button>
    </>
  );
}