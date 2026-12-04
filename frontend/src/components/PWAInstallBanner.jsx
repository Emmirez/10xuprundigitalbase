import { useState, useEffect } from "react";
import { X, Download, Smartphone, TrendingUp } from "lucide-react";
import { useTranslation, Trans } from "react-i18next";

const DISMISS_KEY = "pwa-banner-dismissed-at";
const DISMISS_DAYS = 3;
const recentlyDismissed = () => {
  try {
    const at = Number(localStorage.getItem(DISMISS_KEY) || 0);
    return Date.now() - at < DISMISS_DAYS * 24 * 60 * 60 * 1000;
  } catch {
    return false;
  }
};
const rememberDismiss = () => {
  try {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
  } catch {
    /* ignore */
  }
};

// bottom: distance from the bottom of the screen (px). Use ~84 above a bottom nav bar.
const PWAInstallBanner = ({ darkMode, bottom = 16 }) => {
  const { t } = useTranslation();
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showAndroidBanner, setShowAndroidBanner] = useState(false);
  const [showIOSBanner, setShowIOSBanner] = useState(false);

  useEffect(() => {
       // Already installed, or closed in the last few days → don't show
    if (
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true ||
      recentlyDismissed()
    )
      return;

    // iPhone / iPad Safari has no install prompt → show the "Add to Home Screen" tip
    const ua = window.navigator.userAgent || "";
    const isIOS =
      /iPad|iPhone|iPod/.test(ua) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);
    if (isIOS && isSafari) {
      const timer = setTimeout(() => setShowIOSBanner(true), 3000);
      return () => clearTimeout(timer);
    }

    if (window.__pwaInstallPrompt) {
      setDeferredPrompt(window.__pwaInstallPrompt);
      setShowAndroidBanner(true);
    }

    const handler = (e) => {
      e.preventDefault();
      window.__pwaInstallPrompt = e;
      setDeferredPrompt(e);
      setShowAndroidBanner(true);
    };

    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleAndroidInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") setShowAndroidBanner(false);
    setDeferredPrompt(null);
  };

  const dismissAndroid = () => {
    rememberDismiss();
    setShowAndroidBanner(false);
  };

  const dismissIOS = () => {
    rememberDismiss();
    setShowIOSBanner(false);
  };

  const bannerBg = darkMode ? "rgba(10,15,30,0.97)" : "rgba(255,255,255,0.98)";
  const borderColor = darkMode
    ? "rgba(245,158,11,0.2)"
    : "rgba(245,158,11,0.3)";
  const textPrimary = darkMode ? "#f1f5f9" : "#0f172a";
  const textSecondary = darkMode ? "#94a3b8" : "#475569";

  if (showAndroidBanner) {
    return (
        <div className="fixed left-0 right-0 z-50 px-4" style={{ bottom }}>
        <div
                  className="relative max-w-lg mx-auto rounded-2xl p-4 shadow-2xl flex items-center gap-4"  
          style={{
            background: bannerBg,
            border: `1px solid ${borderColor}`,
            backdropFilter: "blur(24px)",
          }}
        >
          {/* Logo */}
                    <img src="/android-chrome-192x192.png" alt="10xUprunDigitalBase" className="w-11 h-11 flex-shrink-0" style={{ objectFit: "contain" }} />
          {/* Text */}
          <div className="flex-1 min-w-0">
            <p
              className="font-display font-bold text-sm"
              style={{ color: textPrimary }}
            >
              10xUprun<span className="gold-text">DigitalBase</span>
            </p>
            <p className="text-xs mt-0.5" style={{ color: textSecondary }}>
              {t("pwa_install_desc")}
            </p>
          </div>

          {/* Install button */}
          <button
            onClick={handleAndroidInstall}
            className="gold-btn flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold flex-shrink-0 border-0 cursor-pointer"
          >
            <Download size={12} />
            {t("badge_install")}
          </button>

                  {/* Dismiss: top-right corner, clear of the chat button */}
          <button
            onClick={dismissAndroid}
            aria-label="Close"
            style={{
              position: "absolute",
              top: -10,
              right: -6,
              width: 26,
              height: 26,
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: darkMode ? "#1e293b" : "#ffffff",
              border: `1px solid ${borderColor}`,
              color: textSecondary,
              boxShadow: "0 4px 12px rgba(0,0,0,0.35)",
              cursor: "pointer",
              zIndex: 2,
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "#f59e0b")}
            onMouseLeave={(e) => (e.currentTarget.style.color = textSecondary)}
          >
            <X size={14} />
          </button>  
        </div>
      </div>
    );
  }

  if (showIOSBanner) {
    return (
        <div className="pwa-banner-wrap fixed left-0 right-0 z-50 px-4" style={{ bottom }}>  
        <div
          className="max-w-lg mx-auto rounded-2xl p-4 shadow-2xl"
          style={{
            background: bannerBg,
            border: `1px solid ${borderColor}`,
            backdropFilter: "blur(24px)",
          }}
        >
          {/* Header */}
          <div className="flex items-center gap-3 mb-3">
                        <img src="/android-chrome-192x192.png" alt="10xUprunDigitalBase" className="w-10 h-10 flex-shrink-0" style={{ objectFit: "contain" }} />
            <div className="flex-1">
              <p
                className="font-display font-bold text-sm"
                style={{ color: textPrimary }}
              >
                10xUprun<span className="gold-text">DigitalBase</span>
              </p>
              <p className="text-xs" style={{ color: textSecondary }}>
                {t("pwa_add_home")}
              </p>
            </div>
            <button
              onClick={dismissIOS}
              style={{ color: textSecondary }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#f59e0b")}
              onMouseLeave={(e) =>
                (e.currentTarget.style.color = textSecondary)
              }
            >
              <X size={16} />
            </button>
          </div>

          {/* Instructions */}
          <div
            className="flex items-center gap-3 rounded-xl p-3"
            style={{
              background: darkMode
                ? "rgba(245,158,11,0.08)"
                : "rgba(245,158,11,0.06)",
              border: "1px solid rgba(245,158,11,0.15)",
            }}
          >
            <Smartphone size={15} className="flex-shrink-0 gold-text" />
            <p
              className="text-xs leading-relaxed"
              style={{ color: textSecondary }}
            >
              <Trans
                i18nKey="pwa_ios_instructions"
                components={{
                  share: <span style={{ color: "#f59e0b" }} className="font-semibold" />,
                  add: <span style={{ color: "#f59e0b" }} className="font-semibold" />,
                }}
              />
            </p>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default PWAInstallBanner;
