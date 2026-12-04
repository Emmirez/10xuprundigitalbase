// frontend/src/sections/CopyTraderVideos.jsx
import React, { useState, useEffect, useRef } from "react";
import { Play, X, TrendingUp, Users, Star, ChevronRight } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import api from "../services/apiService";
import { useTranslation } from "react-i18next";

function StarRating({ value }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          className="w-3 h-3"
          fill={s <= Math.round(value) ? "#f59e0b" : "transparent"}
          stroke={s <= Math.round(value) ? "#f59e0b" : "#475569"}
          strokeWidth={1.5}
        />
      ))}
    </div>
  );
}

function VideoModal({ trader, onClose, darkMode }) {
  const { t } = useTranslation();
  const ref = useRef();
  useEffect(() => {
    function handleKey(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const modalBg = darkMode ? "rgba(0,0,0,0.92)" : "rgba(0,0,0,0.85)";
  const cardBg = darkMode ? "#0a0f1e" : "#ffffff";
  const textClr = darkMode ? "#f1f5f9" : "#1e293b";
  const mutedClr = darkMode ? "#64748b" : "#94a3b8";

  return (
    <div
      className="fixed inset-0 z-[999] flex items-center justify-center p-4"
      style={{ background: modalBg, backdropFilter: "blur(12px)" }}
      onClick={onClose}
    >
      <div
        className="relative w-full rounded-3xl overflow-hidden shadow-2xl"
        style={{
          maxWidth: 720,
          border: `1px solid ${darkMode ? "rgba(245,158,11,0.3)" : "rgba(245,158,11,0.2)"}`,
          background: cardBg,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full flex items-center justify-center transition-colors"
          style={{ background: "rgba(0,0,0,0.7)", color: "#f1f5f9" }}
        >
          <X className="w-5 h-5" />
        </button>

        {trader.videoUrl ? (
          <video
            ref={ref}
            src={trader.videoUrl}
            controls
            autoPlay
            playsInline
            className="w-full"
            style={{ maxHeight: "70vh", background: "#000" }}
          />
        ) : (
          <div
            className="w-full flex flex-col items-center justify-center"
            style={{
              height: 340,
              background: darkMode
                ? "rgba(245,158,11,0.04)"
                : "rgba(245,158,11,0.06)",
            }}
          >
            <Play
              className="w-16 h-16"
              style={{
                color: darkMode
                  ? "rgba(245,158,11,0.4)"
                  : "rgba(245,158,11,0.3)",
                marginBottom: 12,
              }}
            />
            <p style={{ color: mutedClr, fontSize: "0.875rem" }}>
              {t("no_video_yet")}
            </p>
          </div>
        )}

        <div
          className="px-6 py-5"
          style={{
            background: darkMode
              ? "rgba(10,15,30,0.97)"
              : "rgba(255,255,255,0.98)",
          }}
        >
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <p
                style={{
                  color: textClr,
                  fontWeight: 700,
                  fontSize: "1.125rem",
                }}
              >
                {trader.name}
              </p>
              <p style={{ color: mutedClr, fontSize: "0.875rem" }}>
                {trader.role}
              </p>
            </div>
            <div className="flex gap-6 text-center">
              <div>
                <div
                  className="font-bold font-mono"
                  style={{ color: "#34d399" }}
                >
                  {trader.roi || "—"}
                </div>
                <div style={{ color: mutedClr, fontSize: "0.7rem" }}>ROI</div>
              </div>
              <div>
                <div
                  className="font-bold font-mono"
                  style={{ color: "#f59e0b" }}
                >
                  {trader.copiers || "—"}
                </div>
                <div style={{ color: mutedClr, fontSize: "0.7rem" }}>
                  {t("copiers")}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TraderCard({ trader, onClick, darkMode }) {
  const { t } = useTranslation();
  const [hovered, setHovered] = useState(false);
  const cardGradient = darkMode
    ? "linear-gradient(145deg, #0d1528, #111827)"
    : "linear-gradient(145deg, #ffffff, #f8fafc)";
  const textClr = darkMode ? "#f1f5f9" : "#1e293b";
  const mutedClr = darkMode ? "#64748b" : "#94a3b8";

  return (
    <div
      className="relative rounded-2xl overflow-hidden cursor-pointer group"
      style={{
        background: cardGradient,
        border: `1px solid ${hovered ? "rgba(245,158,11,0.45)" : darkMode ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.08)"}`,
        transition: "border-color 0.25s, transform 0.25s, box-shadow 0.25s",
        transform: hovered ? "translateY(-4px)" : "none",
        boxShadow: hovered
          ? darkMode
            ? "0 20px 50px rgba(245,158,11,0.12)"
            : "0 20px 40px rgba(0,0,0,0.1)"
          : darkMode
            ? "0 4px 16px rgba(0,0,0,0.3)"
            : "0 4px 12px rgba(0,0,0,0.05)",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => onClick(trader)}
    >
      <div
        className="relative"
        style={{
          paddingBottom: "133%",
          background: darkMode ? "#0a0f1e" : "#f1f5f9",
        }}
      >
        {trader.thumbnail ? (
          <img
            src={trader.thumbnail}
            alt={trader.name}
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{
              background: darkMode
                ? "linear-gradient(135deg, rgba(245,158,11,0.08), rgba(217,119,6,0.04))"
                : "linear-gradient(135deg, rgba(245,158,11,0.06), rgba(217,119,6,0.02))",
            }}
          >
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center text-3xl font-bold"
              style={{
                background: darkMode
                  ? "linear-gradient(135deg, #f59e0b33, #d9770622)"
                  : "linear-gradient(135deg, #f59e0b22, #d9770611)",
                border: `2px solid ${darkMode ? "rgba(245,158,11,0.3)" : "rgba(245,158,11,0.2)"}`,
                color: "#f59e0b",
              }}
            >
              {trader.name?.charAt(0) || "?"}
            </div>
          </div>
        )}

        <div
          className="absolute inset-0"
          style={{
            background: darkMode
              ? "linear-gradient(to top, rgba(10,15,30,0.95) 0%, rgba(10,15,30,0.3) 50%, transparent 100%)"
              : "linear-gradient(to top, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.2) 50%, transparent 100%)",
          }}
        />

        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{ opacity: hovered ? 1 : 0.7, transition: "opacity 0.2s" }}
        >
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center shadow-xl"
            style={{
              background: hovered
                ? "rgba(245,158,11,0.9)"
                : darkMode
                  ? "rgba(255,255,255,0.18)"
                  : "rgba(0,0,0,0.1)",
              border: "2px solid rgba(245,158,11,0.6)",
              backdropFilter: "blur(6px)",
              transition: "background 0.2s",
            }}
          >
            <Play
              className="w-6 h-6 fill-current ml-0.5"
              style={{
                color: hovered ? "#0a0f1e" : darkMode ? "#fff" : "#1e293b",
              }}
            />
          </div>
        </div>

        {trader.roi && (
          <div
            className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-bold font-mono"
            style={{
              background: "rgba(16,185,129,0.18)",
              border: "1px solid rgba(16,185,129,0.35)",
              color: "#34d399",
            }}
          >
            {trader.roi}
          </div>
        )}
      </div>

      <div className="p-4">
        <p className="font-bold text-sm truncate" style={{ color: textClr }}>
          {trader.name}
        </p>
        <p className="text-xs mt-0.5 truncate" style={{ color: mutedClr }}>
          {trader.role}
        </p>

        <div className="flex items-center justify-between mt-3">
          <StarRating value={trader.rating || 5} />
          <div
            className="flex items-center gap-1 text-xs"
            style={{ color: mutedClr }}
          >
            <Users className="w-3 h-3" />
            <span>{trader.copiers || "0"}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CopyTraderVideos() {
  const { t } = useTranslation();
  const { darkMode } = useTheme();
  const [traders, setTraders] = useState([]);
  const [active, setActive] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const response = await api.get("/trader-stories");
        const data = response.data;
        setTraders(data || []);
      } catch (err) {
        console.error("Failed to load traders:", err);
        setTraders([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const bgGradient = darkMode
    ? "linear-gradient(180deg, #060b18 0%, #080d1c 100%)"
    : "linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%)";
  const textClr = darkMode ? "#f1f5f9" : "#0f172a";
  const mutedClr = darkMode ? "#64748b" : "#64748b";

  return (
    <section
      className="relative py-20 overflow-hidden"
      style={{ background: bgGradient }}
    >
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[300px] rounded-full blur-3xl pointer-events-none"
        style={{
          background: darkMode
            ? "rgba(245,158,11,0.04)"
            : "rgba(245,158,11,0.06)",
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
          <div>
            <div
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold mb-4"
              style={{
                background: darkMode
                  ? "rgba(245,158,11,0.1)"
                  : "rgba(245,158,11,0.08)",
                border: `1px solid ${darkMode ? "rgba(245,158,11,0.25)" : "rgba(245,158,11,0.2)"}`,
                color: "#f59e0b",
              }}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              {t("copy_trader_community")}
            </div>

            <h2
              className="font-black leading-tight"
              style={{ fontSize: "clamp(2rem,5vw,3.2rem)", color: textClr }}
            >
              {t("learn_from_our")}{" "}
              <span
                style={{
                  background: "linear-gradient(90deg,#f59e0b,#d97706)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                {t("best_traders")}
              </span>
            </h2>
            <p className="mt-2 text-base max-w-lg" style={{ color: mutedClr }}>
              {t("copy_videos_subtitle")}
            </p>
          </div>

          <a
            href="/copy-trader"
            className="flex-shrink-0 inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold transition-all hover:opacity-80"
            style={{
              background: darkMode
                ? "rgba(245,158,11,0.12)"
                : "rgba(245,158,11,0.1)",
              border: `1px solid ${darkMode ? "rgba(245,158,11,0.3)" : "rgba(245,158,11,0.25)"}`,
              color: "#f59e0b",
            }}
          >
            {t("see_all_stories")} <ChevronRight className="w-4 h-4" />
          </a>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="rounded-2xl animate-pulse"
                style={{
                  paddingBottom: "160%",
                  background: darkMode
                    ? "rgba(255,255,255,0.05)"
                    : "rgba(0,0,0,0.05)",
                }}
              />
            ))}
          </div>
        ) : traders.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">🎥</div>
            <p style={{ color: mutedClr }}>
              {t("no_traders_yet")}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {traders.map((t, idx) => (
              <TraderCard
                key={t._id || idx}
                trader={t}
                onClick={setActive}
                darkMode={darkMode}
              />
            ))}
          </div>
        )}
      </div>

      {active && (
        <VideoModal
          trader={active}
          onClose={() => setActive(null)}
          darkMode={darkMode}
        />
      )}
    </section>
  );
}
