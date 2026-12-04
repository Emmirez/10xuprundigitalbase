import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ChevronDown, Check, AlertTriangle } from "lucide-react";
import api from "../services/apiService";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useCurrency } from "../context/CurrencyContext";

/*
  "Pay with" picker — lets the user choose ONE coin to pay for a trade,
  gold purchase, subscription or investment. Everything is priced in USD;
  the backend converts the chosen coin at the live price. Results are paid
  back in USDT.

  Props
  - value / onChange: the selected coin ("USDT", "USD", "BTC", "ETH", "SOL", "BNB")
  - usdNeeded: optional USD amount the order costs (shows how much coin is used)
  - balances: optional { USDT, USD, BTC, ... } (default: logged-in user's wallet)
               — admin pages pass the selected user's balances here
  - label: optional custom label
*/

export const PAY_COINS = [
  { id: "USDT", name: "Tether", img: "https://assets.coingecko.com/coins/images/325/small/Tether.png" },
  { id: "USD", name: "US Dollar", img: null },
  { id: "BTC", name: "Bitcoin", img: "https://assets.coingecko.com/coins/images/1/small/bitcoin.png" },
  { id: "ETH", name: "Ethereum", img: "https://assets.coingecko.com/coins/images/279/small/ethereum.png" },
  { id: "SOL", name: "Solana", img: "https://assets.coingecko.com/coins/images/4128/small/solana.png" },
  { id: "BNB", name: "BNB", img: "https://assets.coingecko.com/coins/images/825/small/bnb-icon2_2x.png" },
];
const CG_IDS = { BTC: "bitcoin", ETH: "ethereum", SOL: "solana", BNB: "binancecoin" };
const STABLE = ["USDT", "USD"];

// Shared price cache so every picker on the page reuses one request
let priceCache = { at: 0, data: null, promise: null };
async function loadPrices() {
  if (priceCache.data && Date.now() - priceCache.at < 60_000) return priceCache.data;
  if (priceCache.promise) return priceCache.promise;
  priceCache.promise = api
    .get("/markets/prices")
    .then((res) => {
      const raw = res.data?.data || res.data || {};
      const out = { USDT: 1, USD: 1 };
      Object.entries(CG_IDS).forEach(([coin, id]) => {
        if (raw[id]?.usd) out[coin] = raw[id].usd;
      });
      priceCache = { at: Date.now(), data: out, promise: null };
      return out;
    })
    .catch(() => {
      priceCache.promise = null;
      return priceCache.data || { USDT: 1, USD: 1 };
    });
  return priceCache.promise;
}

/** Hook: live USD prices for the pay coins */
export function usePayPrices() {
  const [prices, setPrices] = useState(priceCache.data || { USDT: 1, USD: 1 });
  useEffect(() => {
    let alive = true;
    loadPrices().then((p) => alive && setPrices(p));
    return () => {
      alive = false;
    };
  }, []);
  return prices;
}

const fmtCoin = (n, coin) => {
  const v = Number(n) || 0;
  if (STABLE.includes(coin)) return v.toFixed(2);
  return v >= 1 ? v.toFixed(4) : v.toFixed(6).replace(/0+$/, "").replace(/\.$/, "");
};

function CoinIcon({ coin, size = 22 }) {
  const c = PAY_COINS.find((x) => x.id === coin);
  if (c?.img)
    return (
      <img
        src={c.img}
        alt=""
        width={size}
        height={size}
        style={{ borderRadius: "50%", flexShrink: 0, background: "#fff" }}
      />
    );
  return (
    <span
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: "linear-gradient(135deg,#16a34a,#22c55e)",
        color: "#fff",
        fontWeight: 800,
        fontSize: size * 0.55,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      $
    </span>
  );
}

export default function PayWithPicker({
  value = "USDT",
  onChange,
  usdNeeded = 0,
  balances: balancesProp,
  label,
  style,
}) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { darkMode } = useTheme();
  const { money } = useCurrency();
  const prices = usePayPrices();
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);

  const balances = balancesProp || user?.wallet?.balances || {};
  const textClr = darkMode ? "#f1f5f9" : "#0f172a";
  const muted = darkMode ? "#94a3b8" : "#64748b";
  const border = darkMode ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.1)";
  const inputBg = darkMode ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)";
  const panelBg = darkMode ? "#0f172a" : "#ffffff";

  useEffect(() => {
    const onDown = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const rows = PAY_COINS.map((c) => {
    const bal = Number(balances?.[c.id] || 0);
    const price = prices[c.id] || (STABLE.includes(c.id) ? 1 : 0);
    return { ...c, bal, price, usd: bal * price };
  });
  const sel = rows.find((r) => r.id === value) || rows[0];

  const need = Number(usdNeeded) || 0;
  const coinNeeded = sel.price ? need / sel.price : 0;
  const enough = need <= 0 || sel.usd + 1e-6 >= need;

  return (
    <div ref={boxRef} style={{ position: "relative", ...style }}>
      <label
        style={{
          display: "block",
          color: muted,
          fontSize: "0.72rem",
          fontWeight: 600,
          marginBottom: 6,
        }}
      >
        {label || t("pay_with")}
      </label>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "10px 12px",
          borderRadius: 12,
          border: `1px solid ${open ? "rgba(245,158,11,0.5)" : border}`,
          background: inputBg,
          cursor: "pointer",
          textAlign: "left",
        }}
      >
        <CoinIcon coin={sel.id} />
        <span style={{ flex: 1, minWidth: 0 }}>
          <span style={{ display: "block", color: textClr, fontWeight: 700, fontSize: "0.85rem" }}>
            {sel.id}
          </span>
          <span style={{ display: "block", color: muted, fontSize: "0.7rem" }}>
            {fmtCoin(sel.bal, sel.id)} {sel.id} · ≈ {money(sel.usd, { decimals: 2 })}
          </span>
        </span>
        <ChevronDown
          style={{
            width: 16,
            height: 16,
            color: muted,
            transform: open ? "rotate(180deg)" : "none",
            transition: "transform .2s",
          }}
        />
      </button>

      {open && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 6px)",
            left: 0,
            right: 0,
            zIndex: 50,
            background: panelBg,
            border: `1px solid ${border}`,
            borderRadius: 14,
            boxShadow: "0 16px 40px rgba(0,0,0,0.35)",
            padding: 6,
            maxHeight: 320,
            overflowY: "auto",
          }}
        >
          {rows.map((r) => {
            const empty = r.bal <= 0;
            const active = r.id === sel.id;
            return (
              <button
                key={r.id}
                type="button"
                disabled={empty}
                onClick={() => {
                  onChange?.(r.id);
                  setOpen(false);
                }}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "9px 10px",
                  borderRadius: 10,
                  border: "none",
                  background: active ? "rgba(245,158,11,0.1)" : "transparent",
                  cursor: empty ? "not-allowed" : "pointer",
                  opacity: empty ? 0.45 : 1,
                  textAlign: "left",
                }}
              >
                <CoinIcon coin={r.id} size={24} />
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ display: "block", color: textClr, fontWeight: 700, fontSize: "0.82rem" }}>
                    {r.id} <span style={{ color: muted, fontWeight: 500 }}>· {r.name}</span>
                  </span>
                  <span style={{ display: "block", color: muted, fontSize: "0.7rem" }}>
                    {fmtCoin(r.bal, r.id)} {r.id}
                  </span>
                </span>
                <span style={{ color: textClr, fontSize: "0.75rem", fontWeight: 600, fontFamily: "monospace" }}>
                  ≈ {money(r.usd, { decimals: 2 })}
                </span>
                {active && <Check style={{ width: 14, height: 14, color: "#f59e0b" }} />}
              </button>
            );
          })}
        </div>
      )}

      {/* What will be used */}
      {need > 0 && (
        <div
          style={{
            marginTop: 6,
            display: "flex",
            alignItems: "center",
            gap: 6,
            fontSize: "0.72rem",
            color: enough ? muted : "#f87171",
          }}
        >
          {!enough && <AlertTriangle style={{ width: 13, height: 13, flexShrink: 0 }} />}
          {enough
            ? t("pay_will_use", {
                amount: `${fmtCoin(coinNeeded, sel.id)} ${sel.id}`,
              }) + (STABLE.includes(sel.id) ? "" : ` (@ $${Number(sel.price).toLocaleString()})`)
            : t("pay_not_enough", { coin: sel.id })}
        </div>
      )}
      <div style={{ marginTop: 3, fontSize: "0.66rem", color: muted }}>
        {t("pay_paid_back_usdt")}
      </div>
    </div>
  );
}