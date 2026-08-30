# 🛒 E-COMMERCE PLATFORM — COMPLETE ROADMAP (Pin-to-Pin)

> Goal: Production-ready, scalable e-commerce platform — har feature included, kuch bhi miss nahi.
> Recommended Stack (default): **Next.js 14+ (App Router) + TypeScript + TailwindCSS + Node.js/Express + MongoDB/PostgreSQL + Redis + AWS S3 + Stripe/Razorpay**
> Har phase ke end me: ✅ = deliverable complete

## 🏷️ BRAND DECISION

- **Name: Velvora** (locked by user, 2026-08-26) — single source of truth: `web/src/lib/constants.ts`
- **Store type: Clothing-only** — categories sirf Men / Women / Kids (no beauty, electronics, home)
- Launch se pehle: velvora.com/.in domain, trademark Class 25+35 check karna
- Note: naam badalna ho toh sirf `constants.ts` edit karo — poori site auto-update

---

## 📋 PHASE 0 — PLANNING & PROJECT SETUP (Week 1)

### 0.1 Requirement Finalization
- [ ] Business model decide karo: B2C single-vendor / Multi-vendor marketplace / D2C
- [ ] Target audience & region (currency, language, tax rules)
- [ ] Feature scope freeze (is roadmap ke saare phases)
- [ ] Competitor analysis (Amazon/Flipkart/Shopify pattern study)

### 0.2 Design System & Wireframes
- [ ] Logo, brand colors, typography finalize
- [ ] Figma wireframes: Home, PLP (listing), PDP (product detail), Cart, Checkout, Account, Admin
- [ ] Mobile-first responsive design plan
- [ ] Dark mode support decision

### 0.3 Tech Architecture
- [ ] Monorepo vs separate frontend/backend decision
- [ ] Database schema design (ERD): Users, Products, Orders, Payments, Reviews, Coupons
- [ ] API design (REST endpoints list ya GraphQL schema)
- [ ] Folder structure:
```
ecommerce/
├── apps/web          → Next.js frontend
├── apps/api          → Express/NestJS backend
├── packages/ui       → shared components
├── packages/types    → shared TS types
└── packages/config   → eslint/ts config
```

### 0.4 Repo & Tooling Setup
- [ ] Git repo init, branch strategy (main/dev/feature)
- [ ] ESLint + Prettier + Husky pre-commit hooks
- [ ] CI/CD pipeline skeleton (GitHub Actions)
- [ ] Env variables setup (.env.example, secrets manager)
- [ ] Docker compose for local dev (app + DB + Redis)

**✅ Deliverable: Approved design docs, repo ready, architecture diagram**

---

## 🔐 PHASE 1 — AUTHENTICATION & USER MANAGEMENT (Week 2)

### 1.1 Backend Auth APIs
- [ ] User registration (email + password, bcrypt hashing)
- [ ] Email verification flow (verification token link)
- [ ] Login / Logout (JWT access token + refresh token rotation)
- [ ] Forgot password / Reset password (email OTP/link, expiry)
- [ ] Phone OTP login (Twilio/M MSG91) — optional
- [ ] Social logins: Google OAuth, Apple, Facebook
- [ ] Rate limiting on auth routes (Redis)
- [ ] Account lockout after failed attempts

### 1.2 User Profile Module
- [ ] Profile CRUD (name, avatar upload, phone, DOB, gender)
- [ ] Multiple addresses (billing/shipping, default address, pincode validation)
- [ ] Change password
- [ ] Delete/deactivate account (GDPR compliance)
- [ ] Session management (view active devices, logout all)

### 1.3 Roles & Permissions (RBAC)
- [ ] Roles: `customer`, `seller` (if multi-vendor), `admin`, `superadmin`
- [ ] Route-level + API-level permission middleware

### 1.4 Frontend Auth UI
- [ ] Register/Login pages with form validation (zod/react-hook-form)
- [ ] OTP screens, forgot-password flow UI
- [ ] Protected routes + auth state persistence
- [ ] Account dashboard layout (sidebar: Profile, Orders, Addresses, Wishlist, Wallet, Settings)

**✅ Deliverable: Full auth system live with social login**

---

## 📦 PHASE 2 — PRODUCT CATALOG & CATEGORIES (Week 3–4)

### 2.1 Category System
- [ ] Nested categories/subcategories (unlimited depth tree)
- [ ] Category attributes (image, banner, slug, SEO meta, sort order)
- [ ] Category page routing (`/category/mens/shoes`)
- [ ] Mega menu navigation with hover dropdowns

### 2.2 Brand/Manufacturer Management
- [ ] Brands CRUD, brand logos, brand pages

### 2.3 Product Core
- [ ] Product CRUD: name, slug, description (rich text), SKU
- [ ] Product images: multiple images, zoom, 360° view support, S3 upload with CDN
- [ ] Product videos support
- [ ] Variants system: size/color/material combinations (each variant = own SKU, price, stock)
- [ ] Pricing: base price, sale price, price history tracking
- [ ] Tax class mapping (GST slabs)
- [ ] Stock/inventory per variant (in-stock/out-of-stock/low-stock threshold)
- [ ] Downloadable/digital products support (optional)
- [ ] Bulk import/export products via CSV/Excel
- [ ] Related products, upsell/cross-sell links

### 2.4 Product Detail Page (PDP)
- [ ] Image gallery with thumbnails + lightbox zoom
- [ ] Variant selectors (color swatches, size chart modal)
- [ ] Price display (MRP strike-through, discount % badge)
- [ ] Stock indicator ("Only 3 left!")
- [ ] Delivery estimator (pincode check → ETA)
- [ ] Add to Cart / Buy Now buttons
- [ ] Wishlist toggle
- [ ] Share buttons (WhatsApp/social/copy link)
- [ ] Tabs: Description, Specifications, Reviews, Shipping & Returns
- [ ] Recently viewed products section

### 2.5 Product Listing Page (PLP)
- [ ] Grid/List view toggle
- [ ] Sorting: popularity, price low-high, high-low, newest, rating
- [ ] Filters: category, brand, price range slider, size, color, rating, discount, availability
- [ ] Filter state in URL (shareable filtered links)
- [ ] Infinite scroll + pagination hybrid
- [ ] Skeleton loaders
- [ ] Product count + active filter chips

**✅ Deliverable: Complete catalog with PDP + PLP live**

---

## 🛒 PHASE 3 — CART, WISHLIST & COMPARE (Week 5)

### 3.1 Shopping Cart
- [ ] Add to cart (guest cart supported via localStorage/session)
- [ ] Guest cart merge on login
- [ ] Quantity update (+/-), remove item, save for later
- [ ] Variant-aware cart items
- [ ] Real-time price calculation (product + tax + discount)
- [ ] Coupon code apply/remove at cart level
- [ ] Cart totals sidebar: subtotal, discount, tax, estimated shipping, total
- [ ] Free-shipping progress bar ("Add ₹200 more for free shipping")
- [ ] Out-of-stock item flagging at checkout
- [ ] Cart icon with live count badge (header)
- [ ] Abandoned cart persistence across devices (logged-in users)

### 3.2 Wishlist
- [ ] Add/remove to wishlist (heart icon everywhere)
- [ ] Wishlist page with move-to-cart
- [ ] Price-drop notification opt-in per wishlist item
- [ ] Public/shareable wishlist (optional gift feature)

### 3.3 Product Compare (optional but nice)
- [ ] Compare up to 4 products side-by-side (specs table)

**✅ Deliverable: Fully functional cart + wishlist**

---

## 💳 PHASE 4 — CHECKOUT & PAYMENTS (Week 6–7)

### 4.1 Checkout Flow (multi-step)
- [ ] Step 1: Address selection/addition (saved addresses, add new, pincode serviceability check)
- [ ] Step 2: Delivery method (standard/express/same-day, slot selection optional)
- [ ] Step 3: Payment method selection
- [ ] Step 4: Review order summary → Place Order
- [ ] Order notes/gift wrap option + gift message
- [ ] Billing = shipping address checkbox

### 4.2 Payment Gateway Integration
- [ ] Razorpay (India) AND/OR Stripe (global) integration
- [ ] UPI, cards, netbanking, wallets, EMI options
- [ ] Cash on Delivery (COD) with COD-fee logic + pincode restrictions
- [ ] Partial payments / advance payment (optional)
- [ ] Payment webhook handling (signature verification)
- [ ] Payment failure/retry handling + auto cart restore
- [ ] Refund processing engine (full/partial, gateway refund API)
- [ ] Wallet/Credits system (store credit as payment method)
- [ ] PCI-DSS compliance note (never store card data — use tokenization)

### 4.3 Coupons & Discounts Engine
- [ ] Coupon types: flat ₹, percentage, free shipping, BOGO (buy X get Y)
- [ ] Rules: min cart value, max discount cap, expiry, usage limit per user/global
- [ ] First-order coupon, user-specific coupons
- [ ] Automatic discounts (sale pricing engine)
- [ ] Coupon validation API + error messaging

### 4.4 Tax & Shipping Calculation
- [ ] GST calculation (CGST/SGST/IGST based on state) or region-based tax
- [ ] Shipping zones + rates (weight-based, price-based, flat)
- [ ] Free shipping threshold rules
- [ ] Invoice generation (PDF, GST-compliant invoice number series)

**✅ Deliverable: End-to-end checkout working with real payments (test mode)**

---

## 📃 PHASE 5 — ORDERS, FULFILLMENT & TRACKING (Week 8)

### 5.1 Order Lifecycle
- [ ] Order statuses: `Placed → Confirmed → Packed → Shipped → Out for Delivery → Delivered` + `Cancelled`, `Returned`, `Refunded`
- [ ] Order confirmation email/SMS with invoice attached
- [ ] Order success/thank-you page
- [ ] Order history page (filters: date/status, search by order ID)
- [ ] Order detail page: items, timeline tracker, invoice download, payment info

### 5.2 Order Management (Admin-side APIs)
- [ ] Status update workflow with audit trail
- [ ] Cancel order (customer-initiated within window; refund trigger)
- [ ] Return/exchange request system (reason codes, image proof upload)
- [ ] Return approval/rejection workflow → refund on pickup
- [ ] Replacement orders

### 5.3 Shipping Integration
- [ ] Courier partner integration (Shiprocket/Delhivery API) OR manual fulfillment
- [ ] Label generation, manifest
- [ ] Tracking webhook ingestion → push status to customer
- [ ] Live tracking page (courier events timeline + map optional)
- [ ] Delivery notifications (shipped/ofd/delivered SMS+email)

**✅ Deliverable: Complete order lifecycle with tracking**

---

## ⭐ PHASE 6 — REVIEWS, RATINGS & Q&A (Week 9)

- [ ] Verified-purchase-only review option
- [ ] Star rating (1–5) + text + photo/video uploads in reviews
- [ ] Helpful votes on reviews (upvote)
- [ ] Rating distribution bars on PDP (5★: 60%, 4★: 20%...)
- [ ] Review moderation queue in admin (approve/reject/flag)
- [ ] Seller/admin replies to reviews
- [ ] Average rating aggregation + recalculation jobs
- [ ] Questions & Answers section (customer asks, admin/others answer)
- [ ] Review reminder email post-delivery (automated)

**✅ Deliverable: Social-proof layer complete**

---

## 🔎 PHASE 7 — SEARCH, RECOMMENDATIONS & MARKETING (Week 10)

### 7.1 Search
- [ ] Elasticsearch/Meilisearch/Algolia integration (typo-tolerant, synonyms)
- [ ] Autocomplete suggestions (products, categories, brands) with popular searches
- [ ] Search results page with same filters/sorting as PLP
- [ ] "Did you mean" spelling correction
- [ ] Zero-results page with suggestions

### 7.2 Recommendations & Personalization
- [ ] "Frequently bought together" bundle
- [ ] "Customers also viewed/bought"
- [ ] Personalized home feed (based on browse/purchase history)
- [ ] Trending/new-arrivals/best-sellers sections
- [ ] Recently viewed carousel

### 7.3 Marketing Tools
- [ ] Newsletter subscription + double opt-in
- [ ] Email campaign basics (welcome, cart abandonment drip via Resend/SendGrid/Brevo)
- [ ] Push notifications (web push via Firebase) — offers, price drops
- [ ] WhatsApp order updates (optional)
- [ ] Referral program (refer code → both get wallet credit)
- [ ] Loyalty points program (earn on purchase, redeem at checkout)
- [ ] Gift cards (purchase + redeem flow)

**✅ Deliverable: Discovery + retention engines live**

---

## 🖥️ PHASE 8 — ADMIN PANEL (Week 11–13)

### 8.1 Dashboard
- [ ] KPI cards: today's revenue, orders, AOV, conversion rate, low-stock alerts
- [ ] Revenue/orders charts (daily/monthly, Chart.js/Recharts)
- [ ] Recent orders table with quick actions
- [ ] Top products/customers widgets

### 8.2 Catalog Admin
- [ ] Products table: search/filter/bulk actions (publish, delete, price update)
- [ ] Product create/edit form (all Phase 2 fields + variants matrix editor)
- [ ] Media library (upload once, reuse; drag-drop, alt-text editing)
- [ ] Categories & brands managers
- [ ] Inventory management: stock adjustments, low-stock reports, stock transfer log

### 8.3 Order Admin
- [ ] All-orders grid with filters (status/payment/date/customer)
- [ ] Order detail: edit items (pre-invoice), status timeline control, refund button
- [ ] Returns/RMA queue with approve/reject + refund execution
- [ ] Print invoice/label/packing slip (bulk print)

### 8.4 Customer Admin
- [ ] Customer list + profiles (LTV, order history, addresses)
- [ ] Block/unblock customers
- [ ] Customer groups (VIP/wholesale pricing tiers optional)

### 8.5 Marketing Admin
- [ ] Coupon manager (create/edit/deactivate, usage stats)
- [ ] Banner/hero-slider manager (homepage CMS blocks)
- [ ] Announcement bar manager
- [ ] Newsletter subscribers export
- [ ] Flash-sale scheduler

### 8.6 Content/CMS
- [ ] Static pages manager (About, Contact, T&C, Privacy, FAQ — rich editor)
- [ ] Blog module (optional SEO play)
- [ ] Navigation menu builder

### 8.7 Settings & Team
- [ ] Store settings: name, logo, currency, timezone, tax settings
- [ ] Shipping zones & rates manager
- [ ] Payment methods toggles
- [ ] Staff accounts with granular permissions + activity logs
- [ ] Data export (orders/products CSV)

**✅ Deliverable: Full admin control over entire platform**

---

## 🚀 PHASE 9 — PERFORMANCE, SEO & SECURITY HARDENING (Week 14)

### 9.1 Performance
- [ ] Image optimization (next/image, AVIF/WebP, lazy loading, blur placeholders)
- [ ] Code splitting + route prefetching
- [ ] Redis caching layer (product cache, category trees, search)
- [ ] DB indexing audit + query optimization (N+1 elimination)
- [ ] CDN for static assets
- [ ] Lighthouse targets: LCP < 2.5s, CLS < 0.1, TTI < 3s

### 9.2 SEO
- [ ] SSR/SSG for catalog pages (Next.js ISR for product/category pages)
- [ ] Dynamic meta tags, Open Graph, Twitter cards
- [ ] XML sitemap generation (auto-updating) + robots.txt
- [ ] Structured data JSON-LD: Product, Offer, AggregateRating, BreadcrumbList
- [ ] Canonical URLs, 301 redirect manager (admin tool)
- [ ] Google Search Console + Analytics (GA4) wiring

### 9.3 Security Checklist
- [ ] HTTPS everywhere + HSTS
- [ ] Input sanitization, parameterized queries (SQLi/NoSQL injection protection)
- [ ] XSS protection (output encoding, CSP headers)
- [ ] CSRF tokens on state-changing requests
- [ ] CORS locked to own domains
- [ ] Helmet/security headers suite
- [ ] File-upload validation (type/size/virus scan)
- [ ] Secrets in env/vault only, rotated keys
- [ ] Audit logging for admin actions
- [ ] Dependency vulnerability scanning (npm audit/Snyk in CI)

**✅ Deliverable: Fast, indexable, hardened platform**

---

## ☁️ PHASE 10 — TESTING, DEPLOYMENT & DEVOPS (Week 15–16)

### 10.1 Testing
- [ ] Unit tests (Vitest/Jest) — pricing engine, coupons, cart math (critical!)
- [ ] API integration tests (supertest) — auth, orders, payments webhooks
- [ ] E2E tests (Playwright): signup→browse→cart→checkout→order flow
- [ ] Load testing (k6/artillery) on checkout path
- [ ] Cross-browser + mobile device testing

### 10.2 Deployment
- [ ] Environments: dev → staging → production
- [ ] Vercel (frontend) + Railway/AWS EC2 (API) OR single VPS with Docker
- [ ] Managed DB (MongoDB Atlas / Neon RDS) with automated backups + PITR
- [ ] Redis cloud instance
- [ ] Error monitoring: Sentry (frontend + backend)
- [ ] Uptime monitoring: BetterStack/UptimeRobot
- [ ] Log aggregation (pino → Logtail/Datadog)
- [ ] Blue-green or rolling deploys, instant rollback plan
- [ ] Database migration strategy (versioned migrations)

### 10.3 Launch Prep
- [ ] Legal pages final: Privacy Policy, Terms, Refund Policy, Shipping Policy
- [ ] Payment gateway LIVE keys switch
- [ ] Domain + SSL + business email setup
- [ ] Seed real catalog data
- [ ] Soft launch → bug bash → public launch 🎉

**✅ Deliverable: LIVE production platform**

---

## 🧠 PHASE 11 — POST-LAUNCH ADVANCED FEATURES (Ongoing)

- [ ] Mobile app (React Native/Expo) sharing backend APIs — Phase 2 app release
- [ ] Multi-vendor marketplace upgrade (seller onboarding, payouts/split payments, vendor dashboards, commission engine)
- [ ] AI features: semantic search, chatbot support agent, AI product descriptions, visual search ("search by image")
- [ ] Subscription/auto-replenish orders (subscribe & save)
- [ ] Pre-order/backorder support
- [ ] Multi-currency + multi-language (i18n)
- [ ] B2B portal (quote requests, bulk pricing tiers, credit terms)
- [ ] POS integration (offline store sync) — optional
- [ ] Advanced analytics warehouse (events → BigQuery/Metabase funnels, cohort analysis)
- [ ] A/B testing framework (home layouts, checkout variants)

---

## 🗓️ TIMELINE SUMMARY

| Phase | Scope | Duration | Cumulative |
|-------|-------|----------|------------|
| 0 | Planning + Setup | Week 1 | W1 |
| 1 | Auth & Users | Week 2 | W2 |
| 2 | Catalog + PDP/PLP | W3–4 | W4 |
| 3 | Cart + Wishlist | Week 5 | W5 |
| 4 | Checkout + Payments | W6–7 | W7 |
| 5 | Orders + Tracking | Week 8 | W8 |
| 6 | Reviews + Q&A | Week 9 | W9 |
| 7 | Search + Marketing | Week 10 | W10 |
| 8 | Admin Panel | W11–13 | W13 |
| 9 | Perf + SEO + Security | Week 14 | W14 |
| 10 | Testing + Deploy + Launch | W15–16 | **W16 🚀** |
| 11 | Advanced/Post-launch | ongoing | ∞ |

---

## ⚡ NON-NEGOTIABLES (har phase me follow karo)

1. **Mobile-first** responsive — 70%+ traffic mobile hota hai
2. **Cart/pricing math unit-tested** — paisa ka hisaab kabhi guess nahi
3. **Idempotent payment webhooks** — duplicate orders impossible
4. **Har admin action logged** — accountability
5. **Backups daily + migration discipline** — data loss = business loss
