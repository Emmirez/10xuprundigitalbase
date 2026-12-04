# 10xUprunDigitalBase — rebrand notes

This project is a rebranded copy of AxionTrade X. All pages, flows and data were kept.

## Brand
- Display name: **10xUprunDigitalBase** (logo shows 10xUprun + gold "Digital" + Base)
- Domain: **10xuprundigitalbase.com** (emails: support/compliance/dpo/legal/careers/security/privacy @10xuprundigitalbase.com)
- Package names, PWA manifest, service-worker cache (`10xuprundigitalbase-v1`), theme storage key, MongoDB database name, CORS origins, referral links, email templates, 2FA issuer and README all updated.

## Translations
- `ru.json` was a copy of the Korean file — fully retranslated into Russian.
- 16 keys used in code were missing from every language (London, United Kingdom, Offices, Values, Team…) — added.
- ~360 hardcoded English strings (Contact form, Register, auth footer, support-ticket modal, risk/regulatory/status/press/help pages, product pages, dashboard bits, activity popups) now use translation keys in all 15 languages.
- Fixed doubled headings ("Our Offices Offices", "Join the Future of Trading. of Trading.", French "Questions Questions", Privacy/AML heading clash).
- Fixed French "d'10x…" grammar after the rename.

## Other fixes
- Removed a real SendGrid API key that was pasted into `backend/.env.example.env` (revoke it in SendGrid).
- `.env.example.env` now lists the variables the code actually reads (BREVO_API_KEY, FRONTEND_URL, COINGECKO_API_KEY).
- Admin profile "Change Password" button crashed (`navigate` undefined) and pointed to a missing route — fixed.
- Footer copyright year is now automatic.

## You still need to set up
- New MongoDB database / Atlas cluster and a new JWT_SECRET + JWT_REFRESH_SECRET
- Brevo: verify 10xuprundigitalbase.com and set EMAIL_FROM
- New Render backend + Vercel frontend; update VITE_API_URL and the CORS list in backend/src/app.js if URLs differ
- Live chat widgets still use AxionTrade's accounts: JivoSite id in frontend/index.html and Smartsupp key in frontend/src/components/SmartsuppChat.jsx
- New GitHub repo (the old .git history was not included)
## Changed files
- README.md
- backend/scripts/createSuperAdmin.js
- backend/src/app.js
- backend/src/controllers/referralController.js
- backend/src/models/TradeModel.js
- backend/src/utils/emailUtils.js
- backend/src/utils/totpUtils.js
- frontend/index.html
- frontend/package-lock.json
- frontend/package.json
- frontend/public/manifest.json
- frontend/public/sw.js
- frontend/src/components/AuthLayout.jsx
- frontend/src/components/AvailableOn.jsx
- frontend/src/components/CreateTicketModal.jsx
- frontend/src/components/ErrorBoundary.jsx
- frontend/src/components/LiveActivityToast.jsx
- frontend/src/components/LiveTradeAlert.jsx
- frontend/src/components/Navbar.jsx
- frontend/src/components/PWAInstallBanner.jsx
- frontend/src/context/ThemeContext.jsx
- frontend/src/i18n/af.json
- frontend/src/i18n/ar.json
- frontend/src/i18n/de.json
- frontend/src/i18n/en.json
- frontend/src/i18n/es.json
- frontend/src/i18n/fr.json
- frontend/src/i18n/hi.json
- frontend/src/i18n/it.json
- frontend/src/i18n/ja.json
- frontend/src/i18n/ko.json
- frontend/src/i18n/nl.json
- frontend/src/i18n/pt.json
- frontend/src/i18n/ru.json
- frontend/src/i18n/tr.json
- frontend/src/i18n/zh.json
- frontend/src/main.jsx
- frontend/src/pages/admin/AdminDashboard.jsx
- frontend/src/pages/admin/SectionAdminProfile.jsx
- frontend/src/pages/admin/SectionDepositSettings.jsx
- frontend/src/pages/auth/Login.jsx
- frontend/src/pages/auth/Register.jsx
- frontend/src/pages/auth/ResetPassword.jsx
- frontend/src/pages/auth/VerifyEmail.jsx
- frontend/src/pages/features/AutomatedTrading.jsx
- frontend/src/pages/features/CopyTrading.jsx
- frontend/src/pages/footer/AMLPolicy.jsx
- frontend/src/pages/footer/APIDoc.jsx
- frontend/src/pages/footer/Blog.jsx
- frontend/src/pages/footer/Careers.jsx
- frontend/src/pages/footer/CookiePolicy.jsx
- frontend/src/pages/footer/Earn.jsx
- frontend/src/pages/footer/Exchange.jsx
- frontend/src/pages/footer/Futures.jsx
- frontend/src/pages/footer/HelpCenter.jsx
- frontend/src/pages/footer/Options.jsx
- frontend/src/pages/footer/Press.jsx
- frontend/src/pages/footer/PrivacyPolicy.jsx
- frontend/src/pages/footer/RegulatoryInfo.jsx
- frontend/src/pages/footer/RiskDisclosure.jsx
- frontend/src/pages/footer/SpotTrading.jsx
- frontend/src/pages/footer/Staking.jsx
- frontend/src/pages/footer/Status.jsx
- frontend/src/pages/footer/TermsOfService.jsx
- frontend/src/pages/products/CashManagement.jsx
- frontend/src/pages/products/Gold.jsx
- frontend/src/pages/products/StocksFunds.jsx
- frontend/src/pages/user/AnnouncementBanner.jsx
- frontend/src/pages/user/BotsPage.jsx
- frontend/src/pages/user/CopyTradingPage.jsx
- frontend/src/pages/user/DashboardNav.jsx
- frontend/src/pages/user/DemoTradingPage.jsx
- frontend/src/pages/user/GoldPage.jsx
- frontend/src/pages/user/KYCPage.jsx
- frontend/src/pages/user/PortfolioSections.jsx
- frontend/src/pages/user/StocksMarketPage.jsx
- frontend/src/pages/user/TradePage.jsx
- frontend/src/pages/user/WithdrawPage.jsx
- frontend/src/sections/AboutSection.jsx
- frontend/src/sections/AboutUs.jsx
- frontend/src/sections/CTA.jsx
- frontend/src/sections/Contact.jsx
- frontend/src/sections/CopyTraderVideos.jsx
- frontend/src/sections/FAQSection.jsx
- frontend/src/sections/Footer.jsx
- frontend/src/sections/LiveNews.jsx
- frontend/src/sections/NotFound.jsx
- frontend/src/sections/Products.jsx
- frontend/src/sections/Security.jsx
- frontend/src/sections/TradingImages.jsx
