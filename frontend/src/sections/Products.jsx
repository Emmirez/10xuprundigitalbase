import React from "react";
import { ArrowRight, Coins, BarChart2, Banknote } from "lucide-react";
import cashflow from "../assets/cashflow.jpg";
import { useTranslation } from "react-i18next";
import dollar from "../assets/dollar.jpg";
import coins from "../assets/coins.jpg";
import { Link } from "react-router-dom";

const PRODUCTS = [
  {
    id: "gold",
    Icon: Coins,
    accent: "#f59e0b",
    accentBg: "rgba(245,158,11,0.15)",
    borderColor: "rgba(245,158,11,0.28)",
    tag: "prod_store_of_value",
    tagBg: "rgba(245,158,11,0.15)",
    title: "gold",
    subtitle: "prod_digital_physical_gold",
    desc: "prod_trade_gold_backed_tokens_with_real_time_",
    features: [
      "prod_gold_backed_tokens",
      "prod_physical_delivery_option",
      "prod_real_time_spot_pricing",
      "prod_zero_custody_fees",
    ],
    img: coins,
  },
  {
    id: "stocks",
    Icon: BarChart2,
    accent: "#60a5fa",
    accentBg: "rgba(96,165,250,0.15)",
    borderColor: "rgba(96,165,250,0.28)",
    tag: "prod_equities_funds",
    tagBg: "rgba(96,165,250,0.15)",
    title: "stocks_funds",
    subtitle: "prod_global_equity_markets",
    desc: "prod_access_global_stocks_etfs_and_index_fund",
    features: [
      "prod_fractional_shares",
      "prod_global_markets_access",
      "prod_etf_index_funds",
      "prod_dividend_reinvestment",
    ],
    img: dollar,
  },
  {
    id: "cash",
    Icon: Banknote,
    accent: "#34d399",
    accentBg: "rgba(52,211,153,0.15)",
    borderColor: "rgba(52,211,153,0.28)",
    tag: "prod_yield_savings",
    tagBg: "rgba(52,211,153,0.15)",
    title: "cash_management_product",
    subtitle: "prod_smart_yield_solutions",
    desc: "prod_earn_competitive_yield_on_idle_cash_high",
    features: [
      "prod_up_to_12_apy",
      "prod_flexible_locked_terms",
      "prod_usdt_usdc_staking",
      "prod_instant_withdrawals",
    ],
    img: cashflow,
  },
];

function ProductCard({ p }) {
  const { t } = useTranslation();
  return (
    <Link
      to={`/${p.id}`}
      id={p.id}
      className="card rounded-3xl overflow-hidden group block"
      style={{ borderColor: p.borderColor }}
    >
      {/* image */}
      <div className="relative h-48 overflow-hidden">
        <img
          src={p.img}
          alt={t(p.title)}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to top,#0f172a,rgba(15,23,42,.5),transparent)",
          }}
        />
        <span
          className="absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-semibold"
          style={{
            background: p.tagBg,
            color: p.accent,
            border: `1px solid ${p.borderColor}`,
          }}
        >
          {t(p.tag)}
        </span>
      </div>

      {/* body */}
      <div className="p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: p.accentBg }}
          >
            <p.Icon className="w-5 h-5" style={{ color: p.accent }} />
          </div>
          <div>
            <h3 className="text-white font-bold text-lg font-display">
              {t(p.title)}
            </h3>
            <p className="text-xs font-medium" style={{ color: p.accent }}>
              {t(p.subtitle)}
            </p>
          </div>
        </div>

        <p className="text-slate-400 text-sm leading-relaxed">{t(p.desc)}</p>

        <ul className="space-y-2">
          {p.features.map((f) => (
            <li
              key={f}
              className="flex items-center gap-2 text-sm text-slate-300"
            >
              <span
                className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                style={{ background: p.accent }}
              />
              {t(f)}
            </li>
          ))}
        </ul>

        <span
          className="flex items-center gap-2 text-sm font-medium group-hover:gap-3 transition-all"
          style={{ color: p.accent }}
        >
          {t("explore")} {t(p.title)} <ArrowRight className="w-4 h-4" />
        </span>
      </div>
    </Link>
  );
}

export default function Products() {
  const { t } = useTranslation();
  const PRODUCTS = [
    {
      id: "gold",
      Icon: Coins,
      accent: "#f59e0b",
      accentBg: "rgba(245,158,11,0.15)",
      borderColor: "rgba(245,158,11,0.28)",
      tag: t("store_of_value"),
      tagBg: "rgba(245,158,11,0.15)",
      title: t("gold"),
      subtitle: t("gold_subtitle"),
      desc: t("gold_desc"),
      features: [
        t("gold_features"),
        t("gold_feature2"),
        t("gold_feature3"),
        t("gold_feature4"),
      ],
      img: coins,
    },
    {
      id: "stocks",
      Icon: BarChart2,
      accent: "#60a5fa",
      accentBg: "rgba(96,165,250,0.15)",
      borderColor: "rgba(96,165,250,0.28)",
      tag: t("equities_funds"),
      tagBg: "rgba(96,165,250,0.15)",
      title: t("stocks_funds"),
      subtitle: t("stocks_subtitle"),
      desc: t("stocks_desc"),
      features: [
        t("stocks_features"),
        t("stocks_feature2"),
        t("stocks_feature3"),
        t("stocks_feature4"),
      ],
      img: dollar,
    },
    {
      id: "cash",
      Icon: Banknote,
      accent: "#34d399",
      accentBg: "rgba(52,211,153,0.15)",
      borderColor: "rgba(52,211,153,0.28)",
      tag: t("yield_savings"),
      tagBg: "rgba(52,211,153,0.15)",
      title: t("cash_management"),
      subtitle: t("cash_subtitle"),
      desc: t("cash_desc"),
      features: [
        t("cash_features"),
        t("cash_feature2"),
        t("cash_feature3"),
        t("cash_feature4"),
      ],
      img: cashflow,
    },
  ];

  return (
    <section id="products" className="py-20 lg:py-28 fade-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <p className="text-yellow-500 text-xs font-semibold mb-3 uppercase tracking-widest">
            {t("our_products")}
          </p>
          <h2
            className="font-display font-extrabold text-white mb-4"
            style={{ fontSize: "clamp(2rem,5vw,3.2rem)" }}
          >
            {t("diversify_portfolio")}{" "}
            <span className="gold-text">{t("portfolio")}</span>
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            {t("products_subtitle")}
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {PRODUCTS.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      </div>
    </section>
  );
}
