# Belle'Mi — Women's Clothing & Genuine Leather E-Commerce Platform

> **Belle'Mi** is a production-grade, secure e-commerce web application crafted for an upscale women's clothing, fashion, and genuine leather goods brand based in Dhaka, Bangladesh. Developed and architected by **Mahbuba Islam Mim**.

---

## 🌟 Brand & Technical Pillars

- **Visual & Brand Aesthetic**: Classic **Times New Roman** editorial typography paired with a soft blush (`#F8E1E7`), rose (`#E8A0B4`), warm ivory (`#FFF8F3`), dusty mauve (`#B98B9C`), champagne gold (`#C9A66B`), and deep plum (`#3D2B3A`) palette.
- **Core Product Specialty**: Women's fashion apparel, winter knitwear, ethnic silks, and 100% Genuine Full-Grain Leather Handbags, Satchels, and Wallets accompanied by authenticity badges and leather care guides.
- **Live Admin CMS & Product Gallery Upload**: Full Admin Console (`/admin`) allowing the owner to add, edit, and remove products with multi-photo local device uploads (`/api/admin/upload`), custom specifications, size/color swatches, and live storefront synchronization.
- **Customer Support & Floating WhatsApp Integration**: Direct customer helpline (`01748950109`) and one-click floating WhatsApp chat (`https://wa.me/8801748950109`) across all pages, dynamically manageable from the Admin Settings panel.
- **Zero Payment Gateway Invariant**: Purely manual transfers (**bKash**, **Nagad**, **Rocket**, **Bank Transfer**) and **Cash on Delivery (COD)**. **Zero credit card processing or gateway code** is present on the platform.
- **Defense-In-Depth Security**: Full compliance with the OWASP Top 10, signed session tokens, server-authoritative calculations, sliding window rate limiters, strict anti-XSS/CRLF sanitization, and automated duplicate TrxID rejection.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework** | Next.js 16 (App Router, Server Components & Server Actions) |
| **Language** | TypeScript 5 (Strict Mode) |
| **Styling** | Tailwind CSS v4 with bespoke luxury design tokens |
| **Database & ORM**| PostgreSQL + Prisma ORM (Parameterized queries only) |
| **State & Store** | In-memory atomic Single Source of Truth (`dataStore.ts`) + Prisma sync |
| **Authentication** | Cryptographically signed session tokens (`jose`, `bcryptjs`, HttpOnly cookies) |
| **Validation** | Zod v4 schemas enforced on all API endpoints and server inputs |
| **Icons** | Lucide React |

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js**: LTS 20.x or higher
- **PostgreSQL**: Version 14 or higher (Optional: platform includes an offline-safe in-memory store)

### 2. Installation
```bash
# Clone or open the repository
cd "f:/Belle'Mi"

# Install dependencies
npm install
```

### 3. Environment Configuration
Copy `.env.example` to `.env` and fill in your settings:
```bash
cp .env.example .env
```

```env
# Database Connection (PostgreSQL)
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/bellemi_db?schema=public"

# Auth & Security
AUTH_SECRET="your-ultra-secure-random-32-byte-hex-secret-here"
NEXTAUTH_URL="http://localhost:3000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_SITE_URL="https://bellemi.com"

# Initial Executive Admin Credentials
ADMIN_EMAIL="admin@example.com"
ADMIN_PASSWORD="your_secure_admin_password_here"
ADMIN_NAME="Your Admin Name"

# Customer Contact & WhatsApp
SHOP_PHONE="01XXXXXXXXX"
SHOP_WHATSAPP="01XXXXXXXXX"

# Manual Payment Wallets (Displayed to customers on checkout)
BKASH_MERCHANT_NUMBER="01700000000"
NAGAD_MERCHANT_NUMBER="01800000000"
ROCKET_MERCHANT_NUMBER="01900000000"

# Banking Credentials
BANK_NAME="City Bank PLC"
BANK_ACCOUNT_NAME="Belle'Mi Ltd"
BANK_ACCOUNT_NUMBER="1234567890123"
BANK_BRANCH="Gulshan 2, Dhaka"

# Delivery Fees (BDT)
INSIDE_DHAKA_DELIVERY_FEE=70
OUTSIDE_DHAKA_DELIVERY_FEE=130
FREE_DELIVERY_THRESHOLD=3000
```

### 4. Database Setup & Seeding
```bash
# Push Prisma schema to PostgreSQL
npx prisma db push

# Generate Prisma Client
npx prisma generate

# Seed catalog, admin accounts, and settings
npx prisma db seed
```

### 5. Running the Application
```bash
# Development mode with Hot Module Replacement
npm run dev

# Production build
npm run build

# Start production server
npm start
```

The platform will be live at `http://localhost:3000`.

---

## 🧪 Automated Test Suites

The project features a suite of automated unit, integration, and security tests:

```bash
# 1. Phase 2 Auth & Password Policy Suite (20 Tests)
npx tsx tests/auth.test.ts

# 2. Phase 3 & 4 Catalog, Cart & Checkout Suite (21 Tests)
npx tsx tests/phase3-phase4-e2e.test.ts

# 3. Phase 5 Executive Admin & User Account Suite (22 Tests)
npx tsx tests/phase5-admin-account.test.ts

# 4. Phase 6 OWASP Top 10 Security Audit Suite (45 Tests)
npx tsx tests/phase6-security-audit.test.ts

# 5. Phase 7 Full End-to-End Customer & Admin Journey Audit (29 Tests)
npx tsx tests/phase7-e2e-audit.test.ts

# 6. Live Server HTTP Verification
npx tsx tests/test-live-phase6.ts
```

All **140+ automated test assertions pass with 100% success rate**.

---

## 🔒 Security Architecture Highlights

1. **Anti-Price Tampering**: Client-side prices in checkout payloads are discarded. The server computes item pricing directly from authoritative catalog constants.
2. **Anti-Fraud Duplicate TrxID Rejection**: Transaction IDs cannot be reused across multiple orders.
3. **Open Redirect Sanitization**: `sanitizeCallbackUrl()` strips protocol-relative links, external schemes, and URL-encoded CRLF attacks (`%0d%0a`), preventing credential-harvesting phishing.
4. **File Upload Safety**: Strict MIME validation (`JPEG`, `PNG`, `WebP`, `AVIF`), 5MB cap, blocking SVGs and executables.
5. **Rate Limiting**: Sliding window rate limiters active on `/api/auth/login`, `/api/auth/register`, `/api/account/password`, `/api/contact`, and `/api/checkout`.
6. **Honeypot Spam Protection**: Invisible honeypot field (`website`) silently drops automated spam bot inquiries without alerting bots.

---

## 🚢 Production Deployment Guide

### Deployment on Vercel
1. Link repository to Vercel.
2. Configure all environment variables from `.env` in the Vercel Dashboard under **Project Settings > Environment Variables**.
3. Set the build command to `npm run build` and output directory to `.next`.
4. Add a production PostgreSQL database (e.g. Supabase, Neon, or AWS RDS).

### Deployment on Linux VPS (Ubuntu / Debian / Docker)
1. Install Node.js LTS and PM2 (`npm install -g pm2`).
2. Clone repository and run `npm ci && npm run build`.
3. Launch with PM2:
   ```bash
   pm2 start npm --name "bellemi" -- start
   pm2 save
   pm2 startup
   ```
4. Set up Nginx as a reverse proxy forwarding port `80`/`443` to `http://localhost:3000`.
5. Obtain a free SSL certificate with Certbot (`certbot --nginx -d bellemi.com`).
6. Set up a daily cron job for unpaid order cancellation:
   ```bash
   0 * * * * curl -X GET https://bellemi.com/api/cron/auto-cancel-unpaid
   ```

---

## 📄 Documentation Index
- **[SECURITY_CHECKLIST.md](./SECURITY_CHECKLIST.md)**: File-by-file OWASP Top 10 implementation matrix.
- **[OWNERS_GUIDE.md](./OWNERS_GUIDE.md)**: Non-technical handbook for store executives.
