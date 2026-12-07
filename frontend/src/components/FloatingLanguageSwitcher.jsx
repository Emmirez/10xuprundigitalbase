import React, { useState, useRef, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useTheme } from "../context/ThemeContext";

const LANGUAGES = [
  { code: "en", name: "English", flag: "https://flagcdn.com/w40/us.png" },
  { code: "es", name: "Español", flag: "https://flagcdn.com/w40/es.png" },
  { code: "fr", name: "Français", flag: "https://flagcdn.com/w40/fr.png" },
  { code: "de", name: "Deutsch", flag: "https://flagcdn.com/w40/de.png" },
  { code: "zh", name: "中文", flag: "https://flagcdn.com/w40/cn.png" },
  { code: "ja", name: "日本語", flag: "https://flagcdn.com/w40/jp.png" },
  { code: "ko", name: "한국어", flag: "https://flagcdn.com/w40/kr.png" },
  { code: "ru", name: "Русский", flag: "https://flagcdn.com/w40/ru.png" },
  { code: "ar", name: "العربية", flag: "https://flagcdn.com/w40/sa.png" },
  { code: "pt", name: "Português", flag: "https://flagcdn.com/w40/pt.png" },
  { code: "it", name: "Italiano", flag: "https://flagcdn.com/w40/it.png" },
  { code: "nl", name: "Nederlands", flag: "https://flagcdn.com/w40/nl.png" },
  { code: "tr", name: "Türkçe", flag: "https://flagcdn.com/w40/tr.png" },
  { code: "af", name: "Afrikaans", flag: "https://flagcdn.com/w40/za.png" },
  { code: "hi", name: "हिन्दी", flag: "https://flagcdn.com/w40/in.png" },
  { code: "sv", name: "Svenska", flag: "https://flagcdn.com/w40/se.png" },
  { code: "no", name: "Norsk", flag: "https://flagcdn.com/w40/no.png" },
  { code: "da", name: "Dansk", flag: "https://flagcdn.com/w40/dk.png" },
  { code: "fi", name: "Suomi", flag: "https://flagcdn.com/w40/fi.png" },
  { code: "pl", name: "Polski", flag: "https://flagcdn.com/w40/pl.png" },
  { code: "el", name: "Ελληνικά", flag: "https://flagcdn.com/w40/gr.png" },
  { code: "ro", name: "Română", flag: "https://flagcdn.com/w40/ro.png" },
  { code: "cs", name: "Čeština", flag: "https://flagcdn.com/w40/cz.png" },
];

// Height of the dashboard bottom navigation bar (see pages/user/BottomNav.jsx)
const BOTTOM_NAV_HEIGHT = 68;

export default function FloatingLanguageSwitcher() {
  const { darkMode } = useTheme();
  const { i18n } = useTranslation();
  const { pathname } = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [hasBottomNav, setHasBottomNav] = useState(false);
  const wrapRef = useRef(null);

  const langCode = (i18n.resolvedLanguage || i18n.language || "en").split("-")[0];
  const current = LANGUAGES.find((l) => l.code === langCode) || LANGUAGES[0];

  // Right-to-left layout for Arabic (moved here from the old header selector)
  useEffect(() => {
    document.documentElement.dir = langCode === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = langCode;
  }, [langCode]);

  // Lift the button above the dashboard bottom nav when it is on the page
  useEffect(() => {
    const check = () =>
      setHasBottomNav(!!document.querySelector("[data-bottom-nav]"));
    check();
    const observer = new MutationObserver(check);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [pathname]);

  // Close on outside click or Escape; close when the page changes
  useEffect(() => {
    const onClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setIsOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setIsOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => setIsOpen(false), [pathname]);

  // Not shown in the admin panel
  if (pathname.startsWith("/admin")) return null;

  const handleSelect = (lang) => {
    i18n.changeLanguage(lang.code);
    setIsOpen(false);
  };

  const textClr = darkMode ? "#f1f5f9" : "#0f172a";
  const mutedClr = darkMode ? "#94a3b8" : "#64748b";
  const cardBg = darkMode ? "rgba(15,23,42,0.97)" : "rgba(255,255,255,0.98)";
  const border = "rgba(245,158,11,0.3)";
  const bottom = (hasBottomNav ? BOTTOM_NAV_HEIGHT : 0) + 20;

  return (
    <div
      ref={wrapRef}
      style={{
        position: "fixed",
        left: 20,
        bottom,
        zIndex: 1000,
        transition: "bottom 0.25s ease",
      }}
    >
      {/* Language list (opens upwards) */}
      {isOpen && (
        <div
          role="listbox"
          aria-label="Language"
          style={{
            position: "absolute",
            bottom: "calc(100% + 10px)",
            left: 0,
            background: cardBg,
            border: `1px solid ${border}`,
            borderRadius: 16,
            padding: 6,
            minWidth: 180,
            maxHeight: "min(60vh, 420px)",
            overflowY: "auto",
            boxShadow: darkMode
              ? "0 16px 40px rgba(0,0,0,0.5)"
              : "0 16px 40px rgba(15,23,42,0.15)",
            backdropFilter: "blur(14px)",
            WebkitBackdropFilter: "blur(14px)",
            animation: "flsIn 0.18s ease",
          }}
        >
          {LANGUAGES.map((lang) => {
            const active = lang.code === current.code;
            return (
              <button
                key={lang.code}
                role="option"
                aria-selected={active}
                onClick={() => handleSelect(lang)}
                style={{
                  width: "100%",
                  padding: "8px 10px",
                  background: active ? "rgba(245,158,11,0.12)" : "transparent",
                  border: "none",
                  borderRadius: 10,
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  cursor: "pointer",
                  color: textClr,
                  fontSize: "0.8rem",
                  fontWeight: active ? 600 : 400,
                  textAlign: "start",
                  transition: "background 0.15s",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = "rgba(245,158,11,0.12)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = active
                    ? "rgba(245,158,11,0.12)"
                    : "transparent")
                }
              >
                <img
                  src={lang.flag}
                  alt=""
                  style={{ width: 20, height: 20, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }}
                />
                <span style={{ flex: 1 }}>{lang.name}</span>
                {active && (
                  <span style={{ color: "#f59e0b", fontWeight: 700, fontSize: "0.75rem" }}>✓</span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Floating flag button */}
      <button
        onClick={() => setIsOpen((o) => !o)}
        aria-label={`Language: ${current.name}`}
        aria-expanded={isOpen}
        title={current.name}
        style={{
          height: 44,
          padding: "0 12px 0 6px",
          borderRadius: 999,
          background: cardBg,
          border: `1px solid ${isOpen ? "#f59e0b" : border}`,
          display: "flex",
          alignItems: "center",
          gap: 8,
          cursor: "pointer",
          boxShadow: darkMode
            ? "0 8px 24px rgba(0,0,0,0.45)"
            : "0 8px 24px rgba(15,23,42,0.15)",
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          transition: "border-color 0.2s, transform 0.2s",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.transform = "translateY(-2px)")}
        onMouseLeave={(e) => (e.currentTarget.style.transform = "translateY(0)")}
      >
        <img
          src={current.flag}
          alt=""
          style={{ width: 30, height: 30, borderRadius: "50%", objectFit: "cover" }}
        />
        <span
          style={{
            color: isOpen ? "#f59e0b" : mutedClr,
            fontSize: "0.75rem",
            fontWeight: 700,
            letterSpacing: "0.05em",
          }}
        >
          {current.code.toUpperCase()}
        </span>
      </button>

      <style>{`@keyframes flsIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }`}</style>
    </div>
  );
}